"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Post } from "@/types/blog";
import { formatPostDate, getInitials } from "@/lib/format";
import { fetchPostById } from "@/lib/api";
import styles from "./PostDetail.module.css";

const AVATAR_CLASSES = [
  styles.avatar0,
  styles.avatar1,
  styles.avatar2,
  styles.avatar3,
];

export function PostDetail({ id }: { id: string }) {
  const [post, setPost] = useState<Post | null>(null);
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
      <Link href="/posts" className={styles.backLink}>
        <span aria-hidden="true">←</span>
        <span>Back to posts</span>
      </Link>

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
    </article>
  );
}