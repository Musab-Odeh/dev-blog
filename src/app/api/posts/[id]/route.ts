import { NextRequest, NextResponse } from "next/server";
import { backendFetch, toProxyResponse } from "@/lib/backend";

type Context = { params: Promise<{ id: string }> };

function isValidId(id: string): boolean {
  return /^\d+$/.test(id) && Number(id) > 0;
}

export async function GET(_req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ detail: "Invalid post id" }, { status: 400 });
  }
  const res = await backendFetch(`/posts/${id}`);
  return toProxyResponse(res, "Post not found");
}

export async function PATCH(req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ detail: "Invalid post id" }, { status: 400 });
  }
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ detail: "Invalid request body" }, { status: 400 });
  }
  const res = await backendFetch(`/posts/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return toProxyResponse(res, "Failed to update post");
}

export async function DELETE(_req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ detail: "Invalid post id" }, { status: 400 });
  }
  const res = await backendFetch(`/posts/${id}`, { method: "DELETE" });
  return toProxyResponse(res, "Failed to delete post");
}