"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

export function Navbar() {
  const pathname = usePathname();
  const isPostsActive = pathname === "/posts" || pathname.startsWith("/posts/");
  const isAboutActive = pathname === "/about";

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/posts" className={styles.logo}>
          dev<span className={styles.logoAccent}>blog</span>
        </Link>

        <nav aria-label="Primary navigation" className={styles.nav}>
          <Link
            href="/posts"
            aria-current={isPostsActive ? "page" : undefined}
            className={`${styles.link} ${isPostsActive ? styles.active : ""}`}
          >
            Posts
          </Link>
          <Link
            href="/about"
            aria-current={isAboutActive ? "page" : undefined}
            className={`${styles.link} ${isAboutActive ? styles.active : ""}`}
          >
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}