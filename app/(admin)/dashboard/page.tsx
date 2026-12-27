import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/require-admin";
import { fetchBadges, fetchEditableProfile, fetchSections, fetchPointers } from "@/lib/content";
import { AdminPage } from "../EditorCard";
import { StorageNote } from "../StorageNote";
import { ProfileImagesEditor } from "./ProfileImagesEditor";
import { BadgesEditor } from "./BadgesEditor";
import { SectionsEditor } from "./SectionsEditor";
import { PointersEditor } from "./PointersEditor";

export const metadata: Metadata = {
  title: "Dashboard — admin",
};

export default async function DashboardPage() {
  if (!(await getAdminSession())) redirect("/login");

  const [badges, sections, pointers, profile] = await Promise.all([
    fetchBadges(),
    fetchSections(),
    fetchPointers(),
    fetchEditableProfile(),
  ]);
  const byf = pointers.filter((p) => p.type === "byf");
  const dni = pointers.filter((p) => p.type === "dni");

  return (
    <AdminPage title="Homepage" description="Changes show up on the public site right after you save.">
      <ProfileImagesEditor profile={profile} index={1} />
      <StorageNote />
      <BadgesEditor badges={badges} index={3} />
      <SectionsEditor sections={sections} index={4} />
      <PointersEditor type="byf" title="Before you follow" items={byf} index={5} />
      <PointersEditor type="dni" title="Do not interact" items={dni} index={6} />
    </AdminPage>
  );
}
