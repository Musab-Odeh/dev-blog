import {
  Author,
  Category,
  CreatePostInput,
  Post,
  PostsListResult,
} from "@/types/blog";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type ApiPost = {
  id: number;
  title: string;
  body: string;
  category_id: number;
  category: Category | null;
  author_id: number;
  author: Author | null;
  cover_image: string;
  created_at: string;
};

type ApiPostsPage = {
  items: ApiPost[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

function mapApiPost(item: ApiPost): Post {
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

  const res = await fetch(`${API_BASE_URL}/posts?${search.toString()}`, {
    signal: params.signal,
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch posts (${res.status})`);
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
  const res = await fetch(`${API_BASE_URL}/authors`, {
    signal,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch authors (${res.status})`);
  }
  const data: { authors: Author[] } = await res.json();
  return data.authors;
}

export async function fetchCategories(
  signal?: AbortSignal
): Promise<Category[]> {
  const res = await fetch(`${API_BASE_URL}/categories`, {
    signal,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch categories (${res.status})`);
  }
  const data: { categories: Category[] } = await res.json();
  return data.categories;
}

export async function fetchPostById(
  id: string,
  signal?: AbortSignal
): Promise<Post> {
  const res = await fetch(`${API_BASE_URL}/posts/${encodeURIComponent(id)}`, {
    signal,
    cache: "no-store",
  });

  if (!res.ok) {
    const err = new Error("Post not found") as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  const rawPost: ApiPost = await res.json();
  return mapApiPost(rawPost);
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  const res = await fetch(`${API_BASE_URL}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    const message =
      typeof errorBody?.detail === "string"
        ? errorBody.detail
        : `Failed to create post (${res.status})`;
    throw new Error(message);
  }

  const created: ApiPost = await res.json();
  return mapApiPost(created);
}