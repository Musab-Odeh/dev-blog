import { NextRequest, NextResponse } from "next/server";
import { backendFetch, toProxyResponse } from "@/lib/backend";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || Number(id) <= 0) {
    return NextResponse.json({ detail: "Invalid user id" }, { status: 400 });
  }
  const body = await req.json().catch(() => null);
  if (!body || (body.status !== "approved" && body.status !== "rejected")) {
    return NextResponse.json(
      { detail: "Status must be 'approved' or 'rejected'" },
      { status: 400 }
    );
  }

  const res = await backendFetch(`/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status: body.status }),
  });
  return toProxyResponse(res, "Failed to update user status");
}