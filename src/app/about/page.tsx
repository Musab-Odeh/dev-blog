import { fetchAuthors } from "@/lib/api";
import { AboutContent } from "@/app/about/_components/AboutContent";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const authors = await fetchAuthors();
  return <AboutContent authors={authors} />;
}