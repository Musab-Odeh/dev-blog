"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/api";
import { getInitials } from "@/lib/format";
import type { User } from "@/types/blog";
import styles from "./Navbar.module.css";

type NavbarProps = {
  user: User | null;
};

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  const isPostsActive = pathname === "/posts" || pathname.startsWith("/posts/");
  const isAboutActive = pathname === "/about";
  const isUsersActive = pathname === "/users";
  const isStatusActive = pathname === "/status";
  const isLoginActive = pathname === "/login";
  const isRegisterActive = pathname === "/register";

  const isApproved = user?.status === "approved";
  const isAuthor = isApproved && user?.role === "author";
  const logoHref = !user ? "/login" : isApproved ? "/posts" : "/status";

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      window.location.assign("/login");
    }
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href={logoHref} className={styles.logo}>
          dev<span className={styles.logoAccent}>blog</span>
        </Link>

        <nav aria-label="Primary navigation" className={styles.nav}>
          {!user && (
            <>
              <Link
                href="/login"
                aria-current={isLoginActive ? "page" : undefined}
                className={`${styles.link} ${isLoginActive ? styles.active : ""}`}
              >
                Log in
              </Link>
              <Link
                href="/register"
                aria-current={isRegisterActive ? "page" : undefined}
                className={styles.signupBtn}
              >
                Sign up
              </Link>
            </>
          )}

          {user && !isApproved && (
            <Link
              href="/status"
              aria-current={isStatusActive ? "page" : undefined}
              className={`${styles.link} ${isStatusActive ? styles.active : ""}`}
            >
              Status
            </Link>
          )}

          {isApproved && (
            <>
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
            </>
          )}

          {isAuthor && (
            <Link
              href="/users"
              aria-current={isUsersActive ? "page" : undefined}
              className={`${styles.link} ${isUsersActive ? styles.active : ""}`}
            >
              Users
            </Link>
          )}

          {user && (
            <div className={styles.userArea}>
              <span className={styles.userChip} title={user.email}>
                <span className={styles.userAvatar}>
                  {getInitials(user.name)}
                </span>
                <span className={styles.userName}>{user.name}</span>
                <span className={styles.roleBadge}>{user.role}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className={styles.logoutBtn}
              >
                {loggingOut ? "Leaving..." : "Log out"}
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}