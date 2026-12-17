"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Author, Category, PostsListResult } from "@/types/blog";
import { fetchAuthors, fetchCategories, fetchPosts } from "@/lib/api";
import { PostCard } from "@/app/posts/_components/PostCard";
import { PostFilters } from "@/app/posts/_components/PostFilters";
import { Pagination } from "@/components/pagination/Pagination";
import { CreatePostModal } from "@/app/posts/_components/CreatePostModal";
import styles from "./PostsBrowser.module.css";

export function PostsBrowser({ canCreate }: { canCreate: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "all";
  const author = searchParams.get("author") ?? "all";
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingAuthors, setLoadingAuthors] = useState(false);

  const categoriesFetchedRef = useRef(false);
  const authorsFetchedRef = useRef(false);

  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);

  const [data, setData] = useState<PostsListResult>({
    posts: [],
    total: 0,
    page,
    pageSize: 6,
    totalPages: 1,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const ensureCategoriesLoaded = useCallback(async () => {
    if (categoriesFetchedRef.current) return;
    categoriesFetchedRef.current = true;
    setLoadingCategories(true);

    try {
      const apiCategories = await fetchCategories();
      setCategories(apiCategories);
    } catch (err) {
      categoriesFetchedRef.current = false;
      console.error("Failed to load categories", err);
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  const ensureAuthorsLoaded = useCallback(async () => {
    if (authorsFetchedRef.current) return;
    authorsFetchedRef.current = true;
    setLoadingAuthors(true);

    try {
      const apiAuthors = await fetchAuthors();
      setAuthors(apiAuthors);
    } catch (err) {
      authorsFetchedRef.current = false;
      console.error("Failed to load authors", err);
    } finally {
      setLoadingAuthors(false);
    }
  }, []);

  useEffect(() => {
    if (category !== "all") ensureCategoriesLoaded();
    if (author !== "all") ensureAuthorsLoaded();
  }, [category, author, ensureCategoriesLoaded, ensureAuthorsLoaded]);

  function handleOpenCreateModal() {
    ensureCategoriesLoaded();
    setIsCreateOpen(true);
  }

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

      try {
        const result = await fetchPosts({
          q,
          category,
          author,
          page,
          pageSize: 6,
          signal: controller.signal,
        });
        setData(result);
      } catch (err) {
        const status = (err as Error & { status?: number }).status;
        if (status === 401) {
          window.location.assign("/login");
          return;
        }
        if (status === 403) {
          window.location.assign("/status");
          return;
        }
        if ((err as Error).name !== "AbortError") {
          setError("Could not load posts from the backend.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();
    return () => controller.abort();
  }, [q, category, author, page, refreshKey]);

  return (
    <div>
      {canCreate && (
        <div className={styles.toolbar}>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className={styles.createBtn}
          >
            + Create post
          </button>
        </div>
      )}

      <PostFilters
        q={q}
        category={category}
        author={author}
        categories={categories}
        authors={authors}
        loadingCategories={loadingCategories}
        loadingAuthors={loadingAuthors}
        onCategoryOpen={ensureCategoriesLoaded}
        onAuthorOpen={ensureAuthorsLoaded}
        onSearchChange={(value) => updateUrlParams({ q: value, page: 1 })}
        onCategoryChange={(value) =>
          updateUrlParams({ category: value, page: 1 })
        }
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
              <div
                className={`${styles.skeletonLine} ${styles.skeletonShort}`}
              />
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
            <PostCard key={post.id} post={post} />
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

      {canCreate && (
        <CreatePostModal
          isOpen={isCreateOpen}
          categories={categories}
          onClose={() => setIsCreateOpen(false)}
          onCreated={() => {
            updateUrlParams({ page: 1 });
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}