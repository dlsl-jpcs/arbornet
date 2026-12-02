import type { ReactNode } from "react";
import { AdminDataProvider } from "@/components/admin/AdminDataProvider";
import { AdminShell } from "@/components/admin/AdminShell";
import { ToastProvider } from "@/components/admin/Toaster";
import { getAdminSeed } from "@/data/admin-seed";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const seed = await getAdminSeed();
  return (
    <AdminDataProvider seed={seed}>
      <ToastProvider>
        <AdminShell>{children}</AdminShell>
      </ToastProvider>
    </AdminDataProvider>
  );
}
