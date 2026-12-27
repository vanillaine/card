import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { getAdminSession } from "@/lib/admin/require-admin";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = {
  title: "Vanillaine admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) return <>{children}</>;

  return (
    <div className="flex min-h-dvh max-lg:flex-col">
      <AdminNav email={session.user.email} />
      <main className="min-w-0 flex-1 p-8 max-md:p-4">{children}</main>
      <Toaster />
    </div>
  );
}
