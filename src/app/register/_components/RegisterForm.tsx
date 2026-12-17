// src/app/register/_components/RegisterForm.tsx
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { register } from "@/lib/api";
import type { UserRole } from "@/types/blog";
import styles from "@/app/_components/AuthForm.module.css";

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$/;

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("reader");
  const [jobTitle, setJobTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!PASSWORD_REGEX.test(password)) {
      setError(
        "Password must be 8–128 characters with uppercase, lowercase, a number, and a special character."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        job_title: role === "author" && jobTitle.trim() ? jobTitle.trim() : null,
      });
      window.location.assign("/status");
    } catch (err) {
      setError((err as Error).message || "Could not create account.");
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h1 className={styles.title}>Create an account</h1>
        <p className={styles.subtitle}>
          All new accounts start as pending until an author reviews and approves
          them.
        </p>

        {error && (
          <div role="alert" className={styles.errorBox}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="register-name" className={styles.label}>
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="register-email" className={styles.label}>
              Email
            </label>
            <input
              id="register-email"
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
            <span className={styles.label}>Account type</span>
            <div className={styles.roleGrid} role="radiogroup" aria-label="Account type">
              <button
                type="button"
                role="radio"
                aria-checked={role === "reader"}
                onClick={() => setRole("reader")}
                className={`${styles.roleOption} ${
                  role === "reader" ? styles.roleSelected : ""
                }`}
              >
                <span className={styles.roleName}>Reader</span>
                <span className={styles.roleDesc}>
                  Browse and read posts after approval
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={role === "author"}
                onClick={() => setRole("author")}
                className={`${styles.roleOption} ${
                  role === "author" ? styles.roleSelected : ""
                }`}
              >
                <span className={styles.roleName}>Author</span>
                <span className={styles.roleDesc}>
                  Publish posts and review user requests
                </span>
              </button>
            </div>
          </div>

          {role === "author" && (
            <div className={styles.field}>
              <label htmlFor="register-job-title" className={styles.label}>
                Job title (optional)
              </label>
              <input
                id="register-job-title"
                type="text"
                maxLength={100}
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g., Backend Engineer"
                className={styles.input}
              />
            </div>
          )}

          <div className={styles.field}>
            <label htmlFor="register-password" className={styles.label}>
              Password
            </label>
            <input
              id="register-password"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className={styles.input}
            />
            <span className={styles.hint}>
              8+ characters with uppercase, lowercase, a number, and a symbol.
            </span>
          </div>

          <div className={styles.field}>
            <label htmlFor="register-confirm" className={styles.label}>
              Confirm password
            </label>
            <input
              id="register-confirm"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className={styles.input}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={styles.submitBtn}
          >
            {submitting ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <p className={styles.footerText}>
          Already have an account?{" "}
          <Link href="/login" className={styles.footerLink}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}