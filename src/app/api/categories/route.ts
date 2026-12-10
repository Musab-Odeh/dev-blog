import { categories } from "@/lib/mock-data";

export async function GET() {
  return Response.json({ categories });
}