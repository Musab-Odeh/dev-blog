import { Suspense } from "react";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/navbar/Navbar";
import { Footer } from "@/components/footer/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "devblog",
  description: "Written by developers, for developers.",
};

async function NavbarLoader() {
  const user = await getCurrentUser();
  return <Navbar user={user} />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={<header className="h-16" />}>
          <NavbarLoader />
        </Suspense>
        <main className="appMain">{children}</main>
        <Footer />
      </body>
    </html>
  );
}