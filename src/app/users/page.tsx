import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAuthorPage } from "@/lib/auth";
import { backendFetch } from "@/lib/backend";
import { UsersManager } from "@/app/users/_components/UsersManager";
import type { User } from "@/types/blog";

async function UsersPageContent() {
  const currentUser = await requireAuthorPage();
  const res = await backendFetch("/users");

  if (res.status === 401) redirect("/login");
  if (res.status === 403) redirect("/posts");
  if (!res.ok) throw new Error("Failed to load users");

  const data = (await res.json()) as { users: User[] };
  return (
    <UsersManager
      initialUsers={data.users}
      currentUserId={currentUser.id}
    />
  );
}

export default function UsersPage() {
  return (
    <Suspense fallback={null}>
      <UsersPageContent />
    </Suspense>
  );
}