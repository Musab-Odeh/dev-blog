import Link from "next/link";
import Image from "next/image";
import { Post } from "@/types/blog";
import { formatPostDate, getInitials } from "@/lib/format";
import styles from "./PostCard.module.css";

const AVATAR_CLASSES = [
  styles.avatar0,
  styles.avatar1,
  styles.avatar2,
  styles.avatar3,
];

type PostCardProps = {
  post: Post;
};

export function PostCard({ post }: PostCardProps) {
  const authorName = post.author?.name ?? "Unknown Author";
  const categoryName = post.category?.name ?? "Uncategorized";
  const initials = getInitials(authorName);
  const avatarClass =
    AVATAR_CLASSES[
      (post.authorId - 1 + AVATAR_CLASSES.length) % AVATAR_CLASSES.length
    ];

  return (
    <Link href={`/posts/${post.id}`} className={styles.card}>
      <div className={styles.mediaBox}>
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={styles.image}
        />
      </div>

      <div className={styles.body}>
        <div>
          <span className={styles.badge}>{categoryName}</span>
        </div>

        <h2 className={styles.title}>{post.title}</h2>

        <div className={styles.meta}>
          <span className={`${styles.avatar} ${avatarClass}`}>{initials}</span>
          <span className={styles.authorName}>{authorName}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.createdAt} className={styles.date}>
            {formatPostDate(post.createdAt)}
          </time>
        </div>
      </div>
    </Link>
  );
}