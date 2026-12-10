import { NextRequest } from "next/server";
import { authors, posts } from "@/lib/mock-data";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const postId = Number(id);

  // Reject non-positive or non-integer IDs (e.g., "abc", "-1", "1.5")
  if (!Number.isInteger(postId) || postId <= 0) {
    return Response.json({ error: "Invalid post id" }, { status: 400 });
  }

  const post = posts.find((item) => item.id === postId);
  if (!post) {
    return Response.json({ error: "Post not found" }, { status: 404 });
  }

  const author = authors.find((item) => item.id === post.authorId) ?? null;

  return Response.json({ post, author });
}