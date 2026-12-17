import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";
import { clearSessionCookie, getSessionToken } from "@/lib/session";

export async function POST() {
  const token = await getSessionToken();
  if (token) {
    // Best-effort server-side revocation (bumps token_version in Postgres)
    await backendFetch("/auth/logout", { method: "POST" }, token).catch(() => null);
  }

  const response = new NextResponse(null, { status: 204 });
  clearSessionCookie(response);
  return response;
}