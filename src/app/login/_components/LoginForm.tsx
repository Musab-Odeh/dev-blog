// src/app/login/_components/LoginForm.tsx
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { login } from "@/lib/api";
import type { UserRole } from "@/types/blog";
import styles from "@/app/_components/AuthForm.module.css";

function getSafeNextPath(raw: string | null, role: UserRole): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/posts";
  if (raw.startsWith("/users") && role !== "author") return "/posts";
  if (
    raw.startsWith("/login") ||
    raw.startsWith("/register") ||
    raw.startsWith("/status")
  ) {
    return "/posts";
  }
  return raw;
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const user = await login({ email: email.trim(), password });
      const target =
        user.status === "approved"
          ? getSafeNextPath(searchParams.get("next"), user.role)
          : "/status";
      window.location.assign(target);
    } catch (err) {
      setError((err as Error).message || "Could not sign in.");
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>
          Sign in to your devblog account to continue.
        </p>

        {error && (
          <div role="alert" className={styles.errorBox}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="login-email" className={styles.label}>
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="login-password" className={styles.label}>
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={styles.input}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={styles.submitBtn}
          >
            {submitting ? "Signing in..." : "Log in"}
          </button>
        </form>

        <p className={styles.footerText}>
          Don&apos;t have an account?{" "}
          <Link href="/register" className={styles.footerLink}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}