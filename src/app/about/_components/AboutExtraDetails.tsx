import type { Author } from "@/types/blog";
import styles from "./AboutExtraDetails.module.css";

const FOUNDED_YEAR = "2024";

type AboutExtraDetailsProps = {
  authors: Author[];
  categoriesCount: number;
};

export default function AboutExtraDetails({
  authors,
  categoriesCount,
}: AboutExtraDetailsProps) {
  const totalPosts = authors.reduce(
    (sum, author) => sum + author.post_count,
    0
  );

  const stats = [
    { value: String(totalPosts), label: "posts published" },
    { value: String(authors.length), label: "authors" },
    { value: String(categoriesCount), label: "topics" },
    { value: FOUNDED_YEAR, label: "founded" },
  ];

  return (
    <div className={styles.extraSection}>
      <h2 className={styles.heading}>More about us</h2>

      <div className={styles.statsGrid}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.statCard}>
            <div className={styles.statValue}>{stat.value}</div>
            <div className={styles.statLabel}>{stat.label}</div>
          </div>
        ))}
      </div>

      <h3 className={styles.heading}>Posts per author</h3>
      <div className={styles.statsGrid}>
        {authors.map((author) => (
          <div key={author.id} className={styles.statCard}>
            <div className={styles.statValue}>{author.post_count}</div>
            <div className={styles.statLabel}>{author.name}</div>
          </div>
        ))}
      </div>

      <p className={styles.note}>
        Every post is reviewed by another team member before it goes live, and
        code samples are tested.
      </p>
    </div>
  );
}