import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionToken } from "@/lib/session";

export const BACKEND_API_URL =
  process.env.BACKEND_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000";

export async function backendFetch(
  path: string,
  init: RequestInit = {},
  tokenOverride?: string | null
): Promise<Response> {
  const token =
    tokenOverride !== undefined ? tokenOverride : await getSessionToken();

  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${BACKEND_API_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}

export async function extractBackendError(
  res: Response,
  fallback: string
): Promise<string> {
  const body = await res.json().catch(() => null);
  if (!body) return fallback;

  if (typeof body.detail === "string") {
    return body.detail;
  }
  if (Array.isArray(body.detail) && body.detail.length > 0) {
    const first = body.detail[0];
    if (typeof first?.msg === "string") {
      return first.msg.replace(/^Value error,\s*/i, "");
    }
  }
  if (typeof body.error === "string") {
    return body.error;
  }
  return fallback;
}

export async function toProxyResponse(
  res: Response,
  fallbackError: string
): Promise<NextResponse> {
  if (res.status === 204) {
    return new NextResponse(null, { status: 204 });
  }

  if (!res.ok) {
    const detail = await extractBackendError(res, fallbackError);
    const response = NextResponse.json({ detail }, { status: res.status });
    if (res.status === 401) {
      clearSessionCookie(response);
    }
    return response;
  }

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}