import { posts, Post } from "@/lib/mock-data";

export type PostsQueryParams = {
  q?: string;
  category?: string;
  author?: string;
  page?: string;
  pageSize?: number;
};

export type PostsQueryResult = {
  posts: Post[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function queryPosts(params: PostsQueryParams): PostsQueryResult {
  const pageSize = params.pageSize ?? 6;
  const requestedPage = parsePositiveInt(params.page, 1);

  let filtered: Post[] = posts;

  // 1. Search by title (case-insensitive)
  const searchTerm = (params.q ?? "").trim().toLowerCase();
  if (searchTerm.length > 0) {
    filtered = filtered.filter((post) =>
      post.title.toLowerCase().includes(searchTerm)
    );
  }

  // 2. Filter by category if a specific one is chosen
  const category = (params.category ?? "").trim();
  if (category.length > 0 && category.toLowerCase() !== "all") {
    filtered = filtered.filter((post) => post.category === category);
  }

  // 3. Filter by author id if a specific one is chosen
  const author = (params.author ?? "").trim();
  if (author.length > 0 && author.toLowerCase() !== "all") {
    const authorId = Number(author);
    if (Number.isInteger(authorId) && authorId > 0) {
      filtered = filtered.filter((post) => post.authorId === authorId);
    }
  }

  // 4. Calculate total items, total pages, and safe current page
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);

  // 5. Slice only the posts belonging to currentPage
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedPosts = filtered.slice(startIndex, startIndex + pageSize);

  return {
    posts: paginatedPosts,
    total,
    page: currentPage,
    pageSize,
    totalPages,
  };
}