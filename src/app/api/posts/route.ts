import { NextRequest } from "next/server";
import { queryPosts } from "@/lib/posts-query";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const result = queryPosts({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    author: searchParams.get("author") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    pageSize: 6,
  });

  return Response.json(result);
}