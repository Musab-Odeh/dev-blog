import { NextRequest, NextResponse } from "next/server";
import { backendFetch, extractBackendError } from "@/lib/backend";
import { setSessionCookie } from "@/lib/session";
import { User } from "@/types/blog";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ detail: "Invalid request body" }, { status: 400 });
  }

  const res = await backendFetch(
    "/auth/register",
    { method: "POST", body: JSON.stringify(body) },
    null
  );

  if (!res.ok) {
    const detail = await extractBackendError(res, "Registration failed");
    return NextResponse.json({ detail }, { status: res.status });
  }

  const data = (await res.json()) as { access_token: string; user: User };
  const response = NextResponse.json({ user: data.user }, { status: 201 });
  setSessionCookie(response, data.access_token);
  return response;
}