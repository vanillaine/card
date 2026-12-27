"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/require-admin";
import { requiredStr, str } from "@/lib/admin/form";
import { deleteMedia, EMPTY_SLOT, saveSlots, type StoredSlot } from "@/lib/admin/media";
import { swapWithNeighbor } from "@/lib/admin/reorder";
import { CONTENT_TAG } from "@/lib/content";
import {
  FAVORITES_MAX,
  FAVORITES_MIN,
  FAVORITE_SECTIONS,
  type FavoriteSectionId,
  type FavoriteSuggestion,
} from "@/lib/content-schema";
import { searchGames } from "@/lib/igdb";
import { prisma } from "@/lib/prisma";
import { searchFilms } from "@/lib/tmdb";

const SUGGESTION_LIMIT = 6;

function sectionConfig(value: string) {
  const config = FAVORITE_SECTIONS.find((s) => s.section === value);
  if (!config) throw new Error("Unknown favorites section");
  return config;
}

const slotRequests = (idol: boolean, image = EMPTY_SLOT, logo = EMPTY_SLOT) => [
  { field: "image", kind: "poster" as const, current: image, required: true },
  ...(idol ? [{ field: "logo", kind: "logo" as const, current: logo, required: true }] : []),
];

const slotData = ([image, logo]: StoredSlot[]) => ({
  imageLink: image.link,
  imageUpload: image.upload,
  useImageUpload: image.useUpload,
  ...(logo && { logoLink: logo.link, logoUpload: logo.upload, useLogoUpload: logo.useUpload }),
});

export async function createFavorite(formData: FormData) {
  await requireAdmin();
  const { section, idol } = sectionConfig(str(formData, "section"));
  const title = requiredStr(formData, "title");

  const count = await prisma.favorite.count({ where: { section } });
  if (count >= FAVORITES_MAX) throw new Error("This section is full");

  const last = await prisma.favorite.findFirst({ where: { section }, orderBy: { order: "desc" } });
  await saveSlots(formData, slotRequests(idol), (slots) =>
    prisma.favorite.create({
      data: {
        section,
        title,
        caption: str(formData, "caption"),
        order: (last?.order ?? -1) + 1,
        ...slotData(slots),
      },
    }),
  );
  updateTag(CONTENT_TAG);
}

export async function updateFavorite(formData: FormData) {
  await requireAdmin();
  const title = requiredStr(formData, "title");
  const previous = await prisma.favorite.findUniqueOrThrow({ where: { id: requiredStr(formData, "id") } });
  const { idol } = sectionConfig(previous.section);
  const requests = slotRequests(
    idol,
    { link: previous.imageLink, upload: previous.imageUpload, useUpload: previous.useImageUpload },
    { link: previous.logoLink, upload: previous.logoUpload, useUpload: previous.useLogoUpload },
  );

  await saveSlots(formData, requests, (slots) =>
    prisma.favorite.update({
      where: { id: previous.id },
      data: { title, caption: str(formData, "caption"), ...slotData(slots) },
    }),
  );
  updateTag(CONTENT_TAG);
}

export async function deleteFavorite(formData: FormData) {
  await requireAdmin();
  const favorite = await prisma.favorite.findUniqueOrThrow({ where: { id: requiredStr(formData, "id") } });

  const count = await prisma.favorite.count({ where: { section: favorite.section } });
  if (count <= FAVORITES_MIN) throw new Error("A section needs at least one favorite");

  await prisma.favorite.delete({ where: { id: favorite.id } });
  await deleteMedia(favorite.imageUpload, favorite.logoUpload);
  updateTag(CONTENT_TAG);
}

export async function moveFavorite(formData: FormData) {
  await requireAdmin();
  const { section } = sectionConfig(str(formData, "section"));
  const rows = await prisma.favorite.findMany({ where: { section }, orderBy: { order: "asc" } });
  await swapWithNeighbor(prisma.favorite, rows, str(formData, "id"), str(formData, "direction"));
  updateTag(CONTENT_TAG);
}

export async function suggestFavorites(section: FavoriteSectionId, query: string): Promise<FavoriteSuggestion[]> {
  await requireAdmin();
  const term = String(query).trim().slice(0, 100);
  if (!term) return [];
  if (section === "films") return searchFilms(term, SUGGESTION_LIMIT);
  if (section === "games") return searchGames(term, SUGGESTION_LIMIT);
  return [];
}
