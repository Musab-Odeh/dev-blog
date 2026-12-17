export type UserRole = "author" | "reader";
export type UserStatus = "pending" | "approved" | "rejected";

export type Author = {
  id: number;
  name: string;
  job_title: string | null;
  role: UserRole;
  post_count: number;
};

export type User = {
  id: number;
  name: string;
  email: string;
  job_title: string | null;
  role: UserRole;
  status: UserStatus;
  post_count: number;
  created_at: string;
};

export type Category = {
  id: number;
  name: string;
  post_count: number;
};

export type Post = {
  id: number;
  title: string;
  body: string;
  categoryId: number;
  category: Category | null;
  coverImage: string;
  authorId: number;
  author: Author | null;
  createdAt: string;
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
  category_id: number;
  cover_image?: string | null;
};

export type UpdatePostInput = Partial<CreatePostInput> & {
  author_id?: number;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  job_title?: string | null;
};

export type ApiPost = {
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

export type ApiPostsPage = {
  items: ApiPost[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};