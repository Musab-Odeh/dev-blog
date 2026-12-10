"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Author, Category, Post } from "@/lib/mock-data";
import { PostCard } from "@/components/post-card/PostCard";
import { PostFilters } from "@/components/post-filters/PostFilters";
import { Pagination } from "@/components/pagination/Pagination";
import styles from "./PostsBrowser.module.css";

type PostsApiResponse = {
  posts: Post[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

type PostsBrowserProps = {
  categories: Category[];
  authors: Author[];
};

export function PostsBrowser({ categories, authors }: PostsBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "all";
  const author = searchParams.get("author") ?? "all";
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const [data, setData] = useState<PostsApiResponse>({
    posts: [],
    total: 0,
    page,
    pageSize: 6,
    totalPages: 1,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const authorMap = new Map<number, Author>(authors.map((a) => [a.id, a]));

  function updateUrlParams(updates: {
    q?: string;
    category?: string;
    author?: string;
    page?: number;
  }) {
    const nextParams = new URLSearchParams(searchParams.toString());

    if (updates.q !== undefined) {
      if (updates.q.trim().length > 0) {
        nextParams.set("q", updates.q);
      } else {
        nextParams.delete("q");
      }
    }

    if (updates.category !== undefined) {
      if (updates.category && updates.category !== "all") {
        nextParams.set("category", updates.category);
      } else {
        nextParams.delete("category");
      }
    }

    if (updates.author !== undefined) {
      if (updates.author && updates.author !== "all") {
        nextParams.set("author", updates.author);
      } else {
        nextParams.delete("author");
      }
    }

    if (updates.page !== undefined) {
      if (updates.page > 1) {
        nextParams.set("page", String(updates.page));
      } else {
        nextParams.delete("page");
      }
    }

    const qs = nextParams.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      setLoading(true);
      setError(null);

      const apiParams = new URLSearchParams();
      if (q.trim()) apiParams.set("q", q.trim());
      if (category && category !== "all") apiParams.set("category", category);
      if (author && author !== "all") apiParams.set("author", author);
      apiParams.set("page", String(page));

      try {
        const res = await fetch(`/api/posts?${apiParams.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to fetch posts");
        }

        const json: PostsApiResponse = await res.json();
        setData(json);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Could not load posts right now.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();
    return () => controller.abort();
  }, [q, category, author, page]);

  return (
    <div>
      <PostFilters
        q={q}
        category={category}
        author={author}
        categories={categories}
        authors={authors}
        onSearchChange={(value) => updateUrlParams({ q: value, page: 1 })}
        onCategoryChange={(value) => updateUrlParams({ category: value, page: 1 })}
        onAuthorChange={(value) => updateUrlParams({ author: value, page: 1 })}
        onClearAll={() => router.replace(pathname, { scroll: false })}
      />

      {error ? (
        <div className={styles.errorState}>{error}</div>
      ) : loading ? (
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className={styles.skeletonCard}>
              <div className={styles.skeletonMedia} />
              <div className={styles.skeletonLine} />
              <div className={`${styles.skeletonLine} ${styles.skeletonShort}`} />
            </div>
          ))}
        </div>
      ) : data.posts.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No posts found</p>
          <p className={styles.emptyText}>
            Try adjusting your search query or clearing active filters.
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {data.posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              author={authorMap.get(post.authorId)}
            />
          ))}
        </div>
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        pageSize={data.pageSize}
        onPageChange={(nextPage) => updateUrlParams({ page: nextPage })}
      />
    </div>
  );
}