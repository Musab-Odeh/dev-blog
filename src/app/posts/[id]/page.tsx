// src/app/posts/[id]/page.tsx
import { Suspense } from "react";
import { requireApprovedPage } from "@/lib/auth";
import { PostDetail } from "@/app/posts/[id]/_components/PostDetail";

type PostDetailPageProps = {
  params: Promise<{ id: string }>;
};

async function PostDetailContent({ params }: PostDetailPageProps) {
  const user = await requireApprovedPage();
  const { id } = await params;
  return (
    <PostDetail
      id={id}
      currentUserId={user.id}
      currentUserRole={user.role}
    />
  );
}

export default function PostDetailPage({ params }: PostDetailPageProps) {
  return (
    <Suspense fallback={null}>
      <PostDetailContent params={params} />
    </Suspense>
  );
}