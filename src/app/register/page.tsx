// src/app/register/page.tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { RegisterForm } from "@/app/register/_components/RegisterForm";

async function RegisterPageContent() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.status === "approved" ? "/posts" : "/status");
  }
  return <RegisterForm />;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterPageContent />
    </Suspense>
  );
}