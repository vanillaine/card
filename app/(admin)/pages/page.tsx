import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getAdminSession } from "@/lib/admin/require-admin";
import { fetchPageDescriptionRows } from "@/lib/content";
import { PAGE_DESCRIPTION_SLOTS } from "@/lib/content-schema";
import { updatePageDescription } from "./actions";
import { EditForm } from "../EditForm";
import { AdminPage, EditorCard, MarkdownHint } from "../EditorCard";

export const metadata: Metadata = {
  title: "Page descriptions — admin",
};

const PAGE_LABELS: Record<string, string> = {
  anime: "Anime & Manga",
  films: "Films & Books",
  games: "Games",
  idols: "Idols",
};

export default async function PagesAdminPage() {
  if (!(await getAdminSession())) redirect("/login");

  const rows = await fetchPageDescriptionRows();
  const bodyOf = (slug: string) => rows.find((r) => r.slug === slug)?.body ?? "";

  const pages = [...new Set(PAGE_DESCRIPTION_SLOTS.map((s) => s.page))];

  return (
    <AdminPage title="Page descriptions" description={<MarkdownHint />}>
      {pages.map((page, i) => (
        <EditorCard key={page} title={PAGE_LABELS[page] ?? page} index={i + 1}>
          {PAGE_DESCRIPTION_SLOTS.filter((s) => s.page === page).map((slot) => (
            <EditForm key={slot.slug} action={updatePageDescription} name={slot.slug} className="flex flex-col gap-1.5">
              <input type="hidden" name="slug" value={slot.slug} />
              <Label htmlFor={slot.slug}>{slot.slug}</Label>
              <Textarea id={slot.slug} name="body" defaultValue={bodyOf(slot.slug)} required />
            </EditForm>
          ))}
        </EditorCard>
      ))}
    </AdminPage>
  );
}
