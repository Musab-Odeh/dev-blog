import Link from "next/link";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p>© 2026 devblog</p>
        <div className={styles.links}>
          <Link href="/posts" className={styles.link}>
            Posts
          </Link>
          <Link href="/about" className={styles.link}>
            About
          </Link>
        </div>
      </div>
    </footer>
  );
}