// src/app/posts/[id]/page.tsx
import { Suspense } from "react";
import { requireApprovedPage } from "@/lib/auth";
import { PostDetail } from "@/app/posts/[id]/_components/PostDetail";

type PostDetailPageProps = {
  params: Promise<{ id: string }>;
};

async function PostDetailContent({ params }: PostDetailPageProps) {
  await requireApprovedPage();
  const { id } = await params;
  return <PostDetail id={id} />;
}

export default function PostDetailPage({ params }: PostDetailPageProps) {
  return (
    <Suspense fallback={null}>
      <PostDetailContent params={params} />
    </Suspense>
  );
}