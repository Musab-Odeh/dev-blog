import { Suspense } from "react";
import { PostsBrowser } from "@/app/posts/_components/PostsBrowser";
import styles from "./posts-page.module.css";

export default function PostsPage() {
  return (
    <section className={styles.section}>
      <h1 className={styles.heading}>Posts</h1>

      <Suspense
        fallback={<div className={styles.fallback}>Loading posts...</div>}
      >
        <PostsBrowser />
      </Suspense>
    </section>
  );
}