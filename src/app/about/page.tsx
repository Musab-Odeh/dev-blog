import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireApprovedPage } from "@/lib/auth";
import { backendFetch } from "@/lib/backend";
import { AboutContent } from "@/app/about/_components/AboutContent";
import type { Author, Category } from "@/types/blog";

async function AboutPageContent() {
  await requireApprovedPage();

  const [authorsRes, categoriesRes] = await Promise.all([
    backendFetch("/authors"),
    backendFetch("/categories"),
  ]);

  if (authorsRes.status === 401 || categoriesRes.status === 401) {
    redirect("/login");
  }
  if (authorsRes.status === 403 || categoriesRes.status === 403) {
    redirect("/status");
  }
  if (!authorsRes.ok || !categoriesRes.ok) {
    throw new Error("Failed to load about page data");
  }

  const authorsData = (await authorsRes.json()) as { authors: Author[] };
  const categoriesData = (await categoriesRes.json()) as {
    categories: Category[];
  };

  return (
    <AboutContent
      authors={authorsData.authors}
      categoriesCount={categoriesData.categories.length}
    />
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={null}>
      <AboutPageContent />
    </Suspense>
  );
}