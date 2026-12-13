import { Author, Category, Post } from "@/lib/mock-data";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const FALLBACK_COVER = "https://picsum.photos/seed/devblog/800/450";

type ApiPost = {
  id: number;
  title: string;
  body: string;
  category: Category;
  author_id: number;
  cover_image: string | null;
  created_at: string;
};

type ApiPostsPage = {
  items: ApiPost[];
  total: number;
  page: number;
  page_size: number;
};

export type PostsListResult = {
  posts: Post[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type CreatePostInput = {
  title: string;
  body: string;
  category: Category;
  author_id: number;
  cover_image?: string | null;
};

function mapApiPost(item: ApiPost): Post {
  return {
    id: item.id,
    title: item.title,
    body: item.body,
    category: item.category,
    authorId: item.author_id,
    coverImage: item.cover_image && item.cover_image.trim() ? item.cover_image : FALLBACK_COVER,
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
  const pageSize = params.pageSize ?? 6;
  const page = params.page ?? 1;
  const search = new URLSearchParams();

  if (params.q && params.q.trim().length > 0) {
    search.set("q", params.q.trim());
  }
  if (params.category && params.category !== "all") {
    search.set("category", params.category);
  }
  if (params.author && params.author !== "all") {
    search.set("author_id", params.author);
  }
  search.set("page", String(page));
  search.set("page_size", String(pageSize));

  const res = await fetch(`${API_BASE_URL}/posts?${search.toString()}`, {
    signal: params.signal,
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch posts (${res.status})`);
  }

  const data: ApiPostsPage = await res.json();
  const totalPages = Math.max(1, Math.ceil(data.total / data.page_size));

  return {
    posts: data.items.map(mapApiPost),
    total: data.total,
    page: data.page,
    pageSize: data.page_size,
    totalPages,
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

export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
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
): Promise<{ post: Post; author: Author | null }> {
  const [postRes, authorsList] = await Promise.all([
    fetch(`${API_BASE_URL}/posts/${encodeURIComponent(id)}`, {
      signal,
      cache: "no-store",
    }),
    fetchAuthors(signal),
  ]);

  if (!postRes.ok) {
    const err = new Error("Post not found") as Error & { status?: number };
    err.status = postRes.status;
    throw err;
  }

  const rawPost: ApiPost = await postRes.json();
  const post = mapApiPost(rawPost);
  const author = authorsList.find((a) => a.id === post.authorId) ?? null;

  return { post, author };
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  const payload = {
    title: input.title.trim(),
    body: input.body.trim(),
    category: input.category,
    author_id: input.author_id,
    cover_image:
      input.cover_image && input.cover_image.trim().length > 0
        ? input.cover_image.trim()
        : null,
  };

  const res = await fetch(`${API_BASE_URL}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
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