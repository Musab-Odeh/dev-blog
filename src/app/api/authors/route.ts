import { backendFetch, toProxyResponse } from "@/lib/backend";

export async function GET() {
  const res = await backendFetch("/authors");
  return toProxyResponse(res, "Failed to fetch authors");
}