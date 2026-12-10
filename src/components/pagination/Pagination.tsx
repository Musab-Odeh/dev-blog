"use client";

import styles from "./Pagination.module.css";

type PaginationProps = {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
};

export function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: PaginationProps) {
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = total === 0 ? 0 : Math.min(page * pageSize, total);
  const isFirst = page <= 1;
  const isLast = page >= totalPages;
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className={styles.wrapper}>
      <p className={styles.summary}>
        {total === 0
          ? "Showing 0 posts"
          : `Showing ${startItem}–${endItem} of ${total} posts`}
      </p>

      <div className={styles.mobileControls}>
        <button
          type="button"
          disabled={isFirst}
          onClick={() => onPageChange(page - 1)}
          className={styles.navBtn}
        >
          <span aria-hidden="true">←</span>
          <span>Prev</span>
        </button>

        <span className={styles.mobileLabel}>
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          disabled={isLast}
          onClick={() => onPageChange(page + 1)}
          className={styles.navBtn}
        >
          <span>Next</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className={styles.desktopControls}>
        <button
          type="button"
          disabled={isFirst}
          onClick={() => onPageChange(page - 1)}
          className={styles.navBtn}
        >
          <span aria-hidden="true">←</span>
          <span>Previous</span>
        </button>

        {pageNumbers.map((num) => {
          const isCurrent = num === page;
          return (
            <button
              key={num}
              type="button"
              aria-current={isCurrent ? "page" : undefined}
              onClick={() => onPageChange(num)}
              className={`${styles.pageBtn} ${
                isCurrent ? styles.pageBtnActive : ""
              }`}
            >
              {num}
            </button>
          );
        })}

        <button
          type="button"
          disabled={isLast}
          onClick={() => onPageChange(page + 1)}
          className={styles.navBtn}
        >
          <span>Next</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}