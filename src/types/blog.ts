export type Author = {
  id: number;
  name: string;
  role: string;
  post_count: number;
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
  author_id: number;
  cover_image?: string | null;
};