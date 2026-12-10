import styles from "./about-layout.module.css";

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.banner}>
        <div className={styles.bannerInner}>
          <h1 className={styles.bannerTitle}>About devblog</h1>
          <p className={styles.bannerSubtitle}>
            Written by developers, for developers.
          </p>
        </div>
      </div>

      <div className={styles.contentArea}>{children}</div>
    </div>
  );
}