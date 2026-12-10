"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Author, Post } from "@/lib/mock-data";
import { formatPostDate, getInitials } from "@/lib/format";
import styles from "./PostDetail.module.css";

type PostDetailResponse = {
  post: Post;
  author: Author | null;
};

const AVATAR_CLASSES = [
  styles.avatar0,
  styles.avatar1,
  styles.avatar2,
  styles.avatar3,
];

export function PostDetail({ id }: { id: string }) {
  const [data, setData] = useState<PostDetailResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPost() {
      setLoading(true);
      setNotFound(false);

      try {
        const res = await fetch(`/api/posts/${encodeURIComponent(id)}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (res.status === 404 || res.status === 400 || !res.ok) {
          setNotFound(true);
          setData(null);
          return;
        }

        const json: PostDetailResponse = await res.json();
        setData(json);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setNotFound(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchPost();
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

  if (notFound || !data?.post) {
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

  const { post, author } = data;
  const authorName = author?.name ?? "Unknown Author";
  const initials = getInitials(authorName);
  const avatarClass =
    AVATAR_CLASSES[(post.authorId - 1 + AVATAR_CLASSES.length) % AVATAR_CLASSES.length];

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
        <span className={styles.badge}>{post.category}</span>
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