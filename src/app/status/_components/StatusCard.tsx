// src/app/status/_components/StatusCard.tsx
"use client";

import { useState } from "react";
import { logout } from "@/lib/api";
import type { User } from "@/types/blog";
import styles from "@/app/_components/AuthForm.module.css";

export function StatusCard({ user }: { user: User }) {
  const [checking, setChecking] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isRejected = user.status === "rejected";

  async function handleRefreshStatus() {
    setChecking(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.status === 401) {
        window.location.assign("/login");
        return;
      }
      if (res.ok) {
        const latest = (await res.json()) as User;
        if (latest.status === "approved") {
          window.location.assign("/posts");
          return;
        }
      }
      window.location.reload();
    } finally {
      setChecking(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      window.location.assign("/login");
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <span
          className={`${styles.statusBadge} ${
            isRejected ? styles.statusRejected : styles.statusPending
          }`}
        >
          {isRejected ? "Request rejected" : "Pending approval"}
        </span>

        <h1 className={styles.title}>
          {isRejected
            ? "Your access request was declined"
            : "Your account is awaiting review"}
        </h1>

        <p className={styles.subtitle}>
          {isRejected
            ? "An author has rejected this account request. You cannot view or create posts with this account."
            : "Thanks for signing up! An author needs to approve your account before you can read posts or access the blog."}
        </p>

        <div className={styles.metaList}>
          <div className={styles.metaRow}>
            <span className={styles.metaLabel}>Name</span>
            <span className={styles.metaValue}>{user.name}</span>
          </div>
          <div className={styles.metaRow}>
            <span className={styles.metaLabel}>Email</span>
            <span className={styles.metaEmail}>{user.email}</span>
          </div>
          <div className={styles.metaRow}>
            <span className={styles.metaLabel}>Requested role</span>
            <span className={styles.metaValue}>{user.role}</span>
          </div>
        </div>

        <div className={styles.actionsStack}>
          {!isRejected && (
            <button
              type="button"
              onClick={handleRefreshStatus}
              disabled={checking}
              className={styles.submitBtn}
            >
              {checking ? "Checking..." : "Check status again"}
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className={styles.secondaryBtn}
          >
            {loggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </div>
    </div>
  );
}