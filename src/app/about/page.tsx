import { fetchAuthors, fetchCategories } from "@/lib/api";
import { AboutContent } from "@/app/about/_components/AboutContent";

// export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [authors, categories] = await Promise.all([
    fetchAuthors(),
    fetchCategories(),
  ]);

  return (
    <AboutContent authors={authors} categoriesCount={categories.length} />
  );
}