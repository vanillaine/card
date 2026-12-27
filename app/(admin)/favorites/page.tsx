import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/require-admin";
import { fetchEditableFavorites } from "@/lib/content";
import { FAVORITE_SECTIONS } from "@/lib/content-schema";
import { AdminPage } from "../EditorCard";
import { StorageNote } from "../StorageNote";
import { FavoritesEditor } from "./FavoritesEditor";

export const metadata: Metadata = {
  title: "Favorites — admin",
};

export default async function FavoritesAdminPage() {
  if (!(await getAdminSession())) redirect("/login");

  const items = await fetchEditableFavorites();

  return (
    <AdminPage
      title="Favorites"
      description="Between 1 and 10 per section. Anime and manga come from your MyAnimeList favorites, so change those there."
    >
      <StorageNote />
      {FAVORITE_SECTIONS.map((config, i) => (
        <FavoritesEditor
          key={config.section}
          config={config}
          items={items.filter((item) => item.section === config.section)}
          index={i + 1}
        />
      ))}
    </AdminPage>
  );
}
