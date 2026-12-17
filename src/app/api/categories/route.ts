import { backendFetch, toProxyResponse } from "@/lib/backend";

export async function GET() {
  const res = await backendFetch("/categories");
  return toProxyResponse(res, "Failed to fetch categories");
}