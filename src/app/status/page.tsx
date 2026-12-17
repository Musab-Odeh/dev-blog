// src/app/status/page.tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAuthenticatedPage } from "@/lib/auth";
import { StatusCard } from "@/app/status/_components/StatusCard";

async function StatusPageContent() {
  const user = await requireAuthenticatedPage();
  if (user.status === "approved") {
    redirect("/posts");
  }
  return <StatusCard user={user} />;
}

export default function StatusPage() {
  return (
    <Suspense fallback={null}>
      <StatusPageContent />
    </Suspense>
  );
}