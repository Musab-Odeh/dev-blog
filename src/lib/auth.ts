import { cache } from "react";
import { redirect } from "next/navigation";
import { backendFetch } from "@/lib/backend";
import { getSessionToken } from "@/lib/session";
import { User } from "@/types/blog";

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = await getSessionToken();
  if (!token) return null;

  const res = await backendFetch("/auth/me", {}, token);
  if (!res.ok) return null;

  return (await res.json()) as User;
});

export async function requireAuthenticatedPage(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireApprovedPage(): Promise<User> {
  const user = await requireAuthenticatedPage();
  if (user.status !== "approved") redirect("/status");
  return user;
}

export async function requireAuthorPage(): Promise<User> {
  const user = await requireApprovedPage();
  if (user.role !== "author") redirect("/posts");
  return user;
}