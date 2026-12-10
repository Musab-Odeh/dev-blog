import { authors, categories, posts } from "@/lib/mock-data";
import styles from "./AboutExtraDetails.module.css";

const FOUNDED_YEAR = "2024";

export default function AboutExtraDetails() {
  const stats = [
    { value: String(posts.length), label: "posts published" },
    { value: String(authors.length), label: "authors" },
    { value: String(categories.length), label: "topics" },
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

      <p className={styles.note}>
        Every post is reviewed by another team member before it goes live, and
        code samples are tested.
      </p>
    </div>
  );
}