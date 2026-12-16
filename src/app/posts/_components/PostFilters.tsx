"use client";

import { Author, Category } from "@/types/blog";
import styles from "./PostFilters.module.css";

type PostFiltersProps = {
  q: string;
  category: string;
  author: string;
  categories: Category[];
  authors: Author[];
  loadingCategories: boolean;
  loadingAuthors: boolean;
  onCategoryOpen: () => void;
  onAuthorOpen: () => void;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onAuthorChange: (value: string) => void;
  onClearAll: () => void;
};

export function PostFilters({
  q,
  category,
  author,
  categories,
  authors,
  loadingCategories,
  loadingAuthors,
  onCategoryOpen,
  onAuthorOpen,
  onSearchChange,
  onCategoryChange,
  onAuthorChange,
  onClearAll,
}: PostFiltersProps) {
  const isCategorySelected = category !== "" && category !== "all";
  const isAuthorSelected = author !== "" && author !== "all";
  const hasActiveFilters =
    q.trim().length > 0 || isCategorySelected || isAuthorSelected;

  return (
    <div className={styles.wrapper}>
      <div className={styles.row}>
        <div className={styles.searchBox}>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className={styles.searchIcon}
          >
            <path
              d="M14.5 14.5L17.5 17.5M16.5 9.5C16.5 13.366 13.366 16.5 9.5 16.5C5.63401 16.5 2.5 13.366 2.5 9.5C2.5 5.63401 5.63401 2.5 9.5 2.5C13.366 2.5 16.5 5.63401 16.5 9.5Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            value={q}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search posts..."
            aria-label="Search posts"
            className={styles.searchInput}
          />
        </div>

        <div className={styles.controls}>
          <div className={styles.selectWrap}>
            <select
              aria-label="Filter by category"
              value={isCategorySelected ? category : "all"}
              onPointerDown={onCategoryOpen}
              onFocus={onCategoryOpen}
              onChange={(e) => onCategoryChange(e.target.value)}
              className={`${styles.select} ${
                isCategorySelected ? styles.selectActive : ""
              }`}
            >
              <option value="all">
                {loadingCategories ? "Loading categories..." : "All categories"}
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className={styles.chevron}
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className={styles.selectWrap}>
            <select
              aria-label="Filter by author"
              value={isAuthorSelected ? author : "all"}
              onPointerDown={onAuthorOpen}
              onFocus={onAuthorOpen}
              onChange={(e) => onAuthorChange(e.target.value)}
              className={`${styles.select} ${
                isAuthorSelected ? styles.selectActive : ""
              }`}
            >
              <option value="all">
                {loadingAuthors ? "Loading authors..." : "All authors"}
              </option>
              {authors.map((auth) => (
                <option key={auth.id} value={String(auth.id)}>
                  {auth.name}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className={styles.chevron}
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearAll}
              className={styles.clearBtn}
            >
              <span aria-hidden="true">×</span>
              <span>Clear filters</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}