"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Category, Post, UserRole } from "@/types/blog";
import { formatPostDate, getInitials } from "@/lib/format";
import { fetchCategories, fetchPostById } from "@/lib/api";
import { EditPostModal } from "./EditPostModal";
import styles from "./PostDetail.module.css";

const AVATAR_CLASSES = [
  styles.avatar0,
  styles.avatar1,
  styles.avatar2,
  styles.avatar3,
];

type PostDetailProps = {
  id: string;
  currentUserId: number;
  currentUserRole: UserRole;
};

export function PostDetail({
  id,
  currentUserId,
  currentUserRole,
}: PostDetailProps) {
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPost() {
      setLoading(true);
      setNotFound(false);

      try {
        const result = await fetchPostById(id, controller.signal);
        setPost(result);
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
          setNotFound(true);
          setPost(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPost();
    return () => controller.abort();
  }, [id]);

  const canEdit =
    !!post && currentUserRole === "author" && currentUserId === post.authorId;

  useEffect(() => {
    if (!canEdit || categories.length > 0) return;
    const controller = new AbortController();
    fetchCategories(controller.signal)
      .then(setCategories)
      .catch(() => {});
    return () => controller.abort();
  }, [canEdit, categories.length]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.skeletonBack} />
        <div className={styles.skeletonHero} />
        <div className={`${styles.skeletonLine} ${styles.skeletonTitle}`} />
        <div className={`${styles.skeletonLine} ${styles.skeletonBody}`} />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className={styles.container}>
        <Link href="/posts" className={styles.backLink}>
          <span aria-hidden="true">←</span>
          <span>Back to posts</span>
        </Link>

        <div className={styles.notFoundCard}>
          <h1 className={styles.notFoundTitle}>Post not found</h1>
          <p className={styles.notFoundText}>
            This post does not exist or may have been removed.
          </p>
        </div>
      </div>
    );
  }

  const authorName = post.author?.name ?? "Unknown Author";
  const categoryName = post.category?.name ?? "Uncategorized";
  const initials = getInitials(authorName);
  const avatarClass =
    AVATAR_CLASSES[
      (post.authorId - 1 + AVATAR_CLASSES.length) % AVATAR_CLASSES.length
    ];

  return (
    <article className={styles.container}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <Link href="/posts" className={styles.backLink}>
          <span aria-hidden="true">←</span>
          <span>Back to posts</span>
        </Link>

        {canEdit && (
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            style={{
              padding: "0.45rem 0.95rem",
              borderRadius: "8px",
              border: "1px solid #d1d5db",
              background: "#fff",
              color: "#111827",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Edit post
          </button>
        )}
      </div>

      <div className={styles.heroImageBox}>
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          priority
          sizes="(max-width: 920px) 100vw, 920px"
          className={styles.heroImage}
        />
      </div>

      <div className={styles.badgeWrap}>
        <span className={styles.badge}>{categoryName}</span>
      </div>

      <h1 className={styles.title}>{post.title}</h1>

      <div className={styles.meta}>
        <span className={`${styles.avatar} ${avatarClass}`}>{initials}</span>
        <span>
          by <span className={styles.authorName}>{authorName}</span>
        </span>
        <span aria-hidden="true">·</span>
        <time dateTime={post.createdAt}>{formatPostDate(post.createdAt)}</time>
      </div>

      <p className={styles.body}>{post.body}</p>

      {canEdit && (
        <EditPostModal
          isOpen={isEditOpen}
          post={post}
          categories={categories}
          onClose={() => setIsEditOpen(false)}
          onUpdated={(updated) => setPost(updated)}
          onDeleted={() => {
            router.push("/posts");
            router.refresh();
          }}
        />
      )}
    </article>
  );
}