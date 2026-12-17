// src/app/login/page.tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/app/login/_components/LoginForm";

async function LoginPageContent() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.status === "approved" ? "/posts" : "/status");
  }
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  );
}