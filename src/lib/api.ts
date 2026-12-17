import {
  ApiPost,
  ApiPostsPage,
  Author,
  Category,
  CreatePostInput,
  LoginInput,
  Post,
  PostsListResult,
  RegisterInput,
  UpdatePostInput,
  User,
  UserRole,
  UserStatus,
} from "@/types/blog";

export type ApiError = Error & { status?: number };

export function mapApiPost(item: ApiPost): Post {
  return {
    id: item.id,
    title: item.title,
    body: item.body,
    categoryId: item.category_id,
    category: item.category,
    authorId: item.author_id,
    author: item.author,
    coverImage: item.cover_image,
    createdAt: item.created_at,
  };
}

async function buildApiError(
  res: Response,
  fallback: string
): Promise<ApiError> {
  const body = await res.json().catch(() => null);
  const message = typeof body?.detail === "string" ? body.detail : fallback;
  const err: ApiError = new Error(message);
  err.status = res.status;
  return err;
}

export async function login(input: LoginInput): Promise<User> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await buildApiError(res, "Login failed");
  const data: { user: User } = await res.json();
  return data.user;
}

export async function register(input: RegisterInput): Promise<User> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await buildApiError(res, "Registration failed");
  const data: { user: User } = await res.json();
  return data.user;
}

export async function logout(): Promise<void> {
  const res = await fetch("/api/auth/logout", { method: "POST" });
  if (!res.ok && res.status !== 204) {
    throw await buildApiError(res, "Logout failed");
  }
}

export async function fetchPosts(params: {
  q?: string;
  category?: string;
  author?: string;
  page?: number;
  pageSize?: number;
  signal?: AbortSignal;
}): Promise<PostsListResult> {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category && params.category !== "all") {
    search.set("category_id", params.category);
  }
  if (params.author && params.author !== "all") {
    search.set("author_id", params.author);
  }
  if (params.page) search.set("page", String(params.page));
  if (params.pageSize) search.set("page_size", String(params.pageSize));

  const res = await fetch(`/api/posts?${search.toString()}`, {
    signal: params.signal,
    cache: "no-store",
  });
  if (!res.ok) {
    throw await buildApiError(res, `Failed to fetch posts (${res.status})`);
  }
  const data: ApiPostsPage = await res.json();
  return {
    posts: data.items.map(mapApiPost),
    total: data.total,
    page: data.page,
    pageSize: data.page_size,
    totalPages: data.total_pages,
  };
}

export async function fetchAuthors(signal?: AbortSignal): Promise<Author[]> {
  const res = await fetch("/api/authors", { signal, cache: "no-store" });
  if (!res.ok) {
    throw await buildApiError(res, `Failed to fetch authors (${res.status})`);
  }
  const data: { authors: Author[] } = await res.json();
  return data.authors;
}

export async function fetchCategories(
  signal?: AbortSignal
): Promise<Category[]> {
  const res = await fetch("/api/categories", { signal, cache: "no-store" });
  if (!res.ok) {
    throw await buildApiError(
      res,
      `Failed to fetch categories (${res.status})`
    );
  }
  const data: { categories: Category[] } = await res.json();
  return data.categories;
}

export async function fetchPostById(
  id: string,
  signal?: AbortSignal
): Promise<Post> {
  const res = await fetch(`/api/posts/${encodeURIComponent(id)}`, {
    signal,
    cache: "no-store",
  });
  if (!res.ok) {
    throw await buildApiError(res, "Post not found");
  }
  const rawPost: ApiPost = await res.json();
  return mapApiPost(rawPost);
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  const res = await fetch("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await buildApiError(res, "Failed to create post");
  return mapApiPost((await res.json()) as ApiPost);
}

export async function updatePost(
  id: number,
  input: UpdatePostInput
): Promise<Post> {
  const res = await fetch(`/api/posts/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await buildApiError(res, "Failed to update post");
  return mapApiPost((await res.json()) as ApiPost);
}

export async function deletePost(id: number): Promise<void> {
  const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
  if (!res.ok && res.status !== 204) {
    throw await buildApiError(res, "Failed to delete post");
  }
}

export async function fetchUsers(params?: {
  status?: UserStatus | "all";
  role?: UserRole | "all";
}): Promise<User[]> {
  const search = new URLSearchParams();
  if (params?.status && params.status !== "all") {
    search.set("status", params.status);
  }
  if (params?.role && params.role !== "all") {
    search.set("role", params.role);
  }
  const qs = search.toString();
  const res = await fetch(qs ? `/api/users?${qs}` : "/api/users", {
    cache: "no-store",
  });
  if (!res.ok) throw await buildApiError(res, "Failed to fetch users");
  const data: { users: User[] } = await res.json();
  return data.users;
}

export async function updateUserStatus(
  userId: number,
  status: "approved" | "rejected"
): Promise<User> {
  const res = await fetch(`/api/users/${userId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    throw await buildApiError(res, "Failed to update user status");
  }
  return (await res.json()) as User;
}