import { authors } from "@/lib/mock-data";
import { AboutContent } from "@/components/about-content/AboutContent";

export default function AboutPage() {
  return <AboutContent authors={authors} />;
}