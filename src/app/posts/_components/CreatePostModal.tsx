"use client";

import { FormEvent, useState } from "react";
import { Author, Category, Post } from "@/types/blog";
import { createPost } from "@/lib/api";
import styles from "./CreatePostModal.module.css";

type CreatePostModalProps = {
  isOpen: boolean;
  categories: Category[];
  authors: Author[];
  onClose: () => void;
  onCreated: (post: Post) => void;
};

export function CreatePostModal({
  isOpen,
  categories,
  authors,
  onClose,
  onCreated,
}: CreatePostModalProps) {
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [authorId, setAuthorId] = useState<number | null>(null);
  const [coverImage, setCoverImage] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const selectedCategoryId: number = categoryId ?? categories[0]?.id ?? 1;
  const selectedAuthorId: number = authorId ?? authors[0]?.id ?? 1;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const created = await createPost({
        title,
        body,
        category_id: selectedCategoryId,
        author_id: selectedAuthorId,
        cover_image: coverImage || null,
      });

      setTitle("");
      setBody("");
      setCoverImage("");
      setCategoryId(null);
      setAuthorId(null);
      onCreated(created);
      onClose();
    } catch (err) {
      setError((err as Error).message || "Could not create post.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-post-title"
    >
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 id="create-post-title" className={styles.title}>
            Create new post
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={styles.closeBtn}
          >
            ×
          </button>
        </div>

        {error && <div className={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="post-title" className={styles.label}>
              Title
            </label>
            <input
              id="post-title"
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Understanding CSS Grid subgrid"
              className={styles.input}
            />
          </div>

          <div className={styles.twoCol}>
            <div className={styles.field}>
              <label htmlFor="post-category" className={styles.label}>
                Category
              </label>
              <select
                id="post-category"
                value={String(selectedCategoryId)}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className={styles.select}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="post-author" className={styles.label}>
                Author
              </label>
              <select
                id="post-author"
                value={String(selectedAuthorId)}
                onChange={(e) => setAuthorId(Number(e.target.value))}
                className={styles.select}
              >
                {authors.map((auth) => (
                  <option key={auth.id} value={String(auth.id)}>
                    {auth.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="post-cover" className={styles.label}>
              Cover image URL (optional)
            </label>
            <input
              id="post-cover"
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="post-body" className={styles.label}>
              Content
            </label>
            <textarea
              id="post-body"
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your post content..."
              className={styles.textarea}
            />
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelBtn}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={styles.submitBtn}
            >
              {submitting ? "Publishing..." : "Publish post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}