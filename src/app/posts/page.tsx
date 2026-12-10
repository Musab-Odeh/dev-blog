import { Suspense } from "react";
import { authors, categories } from "@/lib/mock-data";
import { PostsBrowser } from "@/components/posts-browser/PostsBrowser";
import styles from "./posts-page.module.css";

export default function PostsPage() {
  return (
    <section className={styles.section}>
      <h1 className={styles.heading}>Posts</h1>

      <Suspense
        fallback={<div className={styles.fallback}>Loading posts...</div>}
      >
        <PostsBrowser categories={categories} authors={authors} />
      </Suspense>
    </section>
  );
}