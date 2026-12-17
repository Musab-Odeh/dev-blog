import { NextRequest, NextResponse } from "next/server";
import { backendFetch, toProxyResponse } from "@/lib/backend";

export async function GET(req: NextRequest) {
  const qs = req.nextUrl.searchParams.toString();
  const path = qs ? `/posts?${qs}` : "/posts";
  const res = await backendFetch(path);
  return toProxyResponse(res, "Failed to fetch posts");
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ detail: "Invalid request body" }, { status: 400 });
  }

  const res = await backendFetch("/posts", {
    method: "POST",
    body: JSON.stringify({
      title: body.title,
      body: body.body,
      category_id: body.category_id,
      cover_image: body.cover_image ?? null,
    }),
  });
  return toProxyResponse(res, "Failed to create post");
}