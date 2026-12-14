import { PostDetail } from "@/app/posts/[id]/_components/PostDetail";

type PostDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { id } = await params;
  return <PostDetail id={id} />;
}