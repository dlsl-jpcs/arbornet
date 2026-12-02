import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function AdminLoginPage() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-page px-4 py-10">
      <LoginForm />
    </main>
  );
}
