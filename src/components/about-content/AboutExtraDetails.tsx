import styles from "./AboutExtraDetails.module.css";

const STATS = [
  { value: "18", label: "posts published" },
  { value: "4", label: "authors" },
  { value: "6", label: "topics" },
  { value: "2024", label: "founded" },
];

export default function AboutExtraDetails() {
  return (
    <div className={styles.extraSection}>
      <h2 className={styles.heading}>More about us</h2>

      <div className={styles.statsGrid}>
        {STATS.map((stat) => (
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