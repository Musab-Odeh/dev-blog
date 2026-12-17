import { NextRequest } from "next/server";
import { backendFetch, toProxyResponse } from "@/lib/backend";

export async function GET(req: NextRequest) {
  const qs = req.nextUrl.searchParams.toString();
  const path = qs ? `/users?${qs}` : "/users";
  const res = await backendFetch(path);
  return toProxyResponse(res, "Failed to fetch users");
}