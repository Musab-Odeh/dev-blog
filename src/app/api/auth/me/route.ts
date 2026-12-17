import { NextResponse } from "next/server";
import { backendFetch, toProxyResponse } from "@/lib/backend";
import { getSessionToken } from "@/lib/session";

export async function GET() {
  const token = await getSessionToken();
  if (!token) {
    return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
  }

  const res = await backendFetch("/auth/me", {}, token);
  return toProxyResponse(res, "Failed to load current user");
}