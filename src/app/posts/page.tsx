import { Suspense } from "react";
import { requireApprovedPage } from "@/lib/auth";
import { PostsBrowser } from "@/app/posts/_components/PostsBrowser";
import styles from "./posts-page.module.css";

async function PostsContent() {
  const user = await requireApprovedPage();
  return <PostsBrowser canCreate={user.role === "author"} />;
}

export default function PostsPage() {
  return (
    <section className={styles.page}>
      <h1 className={styles.heading}>Posts</h1>
      <Suspense fallback={null}>
        <PostsContent />
      </Suspense>
    </section>
  );
}