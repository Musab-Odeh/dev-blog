"use client";

import { FormEvent, useEffect, useState } from "react";
import { Category, Post } from "@/types/blog";
import { deletePost, updatePost } from "@/lib/api";
import modalStyles from "@/app/posts/_components/CreatePostModal.module.css";

type EditPostModalProps = {
  isOpen: boolean;
  post: Post;
  categories: Category[];
  onClose: () => void;
  onUpdated: (post: Post) => void;
  onDeleted: () => void;
};

export function EditPostModal({
  isOpen,
  post,
  categories,
  onClose,
  onUpdated,
  onDeleted,
}: EditPostModalProps) {
  const [title, setTitle] = useState(post.title);
  const [categoryId, setCategoryId] = useState<number>(post.categoryId);
  const [coverImage, setCoverImage] = useState(post.coverImage);
  const [body, setBody] = useState(post.body);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle(post.title);
      setCategoryId(post.categoryId);
      setCoverImage(post.coverImage);
      setBody(post.body);
      setError(null);
    }
  }, [isOpen, post]);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const updated = await updatePost(post.id, {
        title,
        body,
        category_id: categoryId,
        cover_image: coverImage || null,
      });
      onUpdated(updated);
      onClose();
    } catch (err) {
      setError((err as Error).message || "Could not update post.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post? This action cannot be undone."
    );
    if (!confirmed) return;

    setError(null);
    setDeleting(true);

    try {
      await deletePost(post.id);
      onDeleted();
    } catch (err) {
      setError((err as Error).message || "Could not delete post.");
      setDeleting(false);
    }
  }

  const busy = submitting || deleting;

  return (
    <div
      className={modalStyles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-post-title"
    >
      <div className={modalStyles.modal}>
        <div className={modalStyles.header}>
          <h2 id="edit-post-title" className={modalStyles.title}>
            Edit post
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close modal"
            className={modalStyles.closeBtn}
          >
            ×
          </button>
        </div>

        {error && <div className={modalStyles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={modalStyles.field}>
            <label htmlFor="edit-post-title-input" className={modalStyles.label}>
              Title
            </label>
            <input
              id="edit-post-title-input"
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={modalStyles.input}
            />
          </div>

          <div className={modalStyles.field}>
            <label htmlFor="edit-post-category" className={modalStyles.label}>
              Category
            </label>
            <select
              id="edit-post-category"
              value={String(categoryId)}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className={modalStyles.select}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className={modalStyles.field}>
            <label htmlFor="edit-post-cover" className={modalStyles.label}>
              Cover image URL (optional)
            </label>
            <input
              id="edit-post-cover"
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className={modalStyles.input}
            />
          </div>

          <div className={modalStyles.field}>
            <label htmlFor="edit-post-body" className={modalStyles.label}>
              Content
            </label>
            <textarea
              id="edit-post-body"
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className={modalStyles.textarea}
            />
          </div>

          <div className={modalStyles.actions}>
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              style={{
                marginRight: "auto",
                backgroundColor: "#dc2626",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "0.6rem 1rem",
                fontWeight: 600,
                cursor: busy ? "not-allowed" : "pointer",
              }}
            >
              {deleting ? "Deleting..." : "Delete post"}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className={modalStyles.cancelBtn}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className={modalStyles.submitBtn}
            >
              {submitting ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}