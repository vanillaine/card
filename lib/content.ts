import { unstable_cache } from "next/cache";
import { mediaId } from "@/lib/media-spec";
import { prisma } from "@/lib/prisma";
import {
  PAGE_DESCRIPTION_SLOTS,
  type FavoriteSectionId,
  type PageDescriptionSlug,
  type PageSlot,
} from "@/lib/content-schema";

export const CONTENT_TAG = "card-content";

export type BadgeItem = { id: string; label: string; value: string };
export type SectionItem = { id: string; label: string; body: string; required: boolean };
export type PointerItem = { id: string; type: "byf" | "dni"; body: string };
export type ProfileImages = { headerImage: string | null; avatarImage: string | null; useDiscordAvatar: boolean };
export type FavoriteItem = {
  id: string;
  section: FavoriteSectionId;
  title: string;
  caption: string;
  image: string;
  logo: string;
};
export type MediaSlot = { link: string; upload: string | null; uploadSize: number; useUpload: boolean };
export type EditableProfile = { avatar: MediaSlot; header: MediaSlot; useDiscordAvatar: boolean };
export type EditableFavorite = Omit<FavoriteItem, "image" | "logo"> & { image: MediaSlot; logo: MediaSlot };
export type PageDescriptionRow = { slug: string; body: string };

export const fetchBadges = (): Promise<BadgeItem[]> =>
  prisma.badge.findMany({ orderBy: { order: "asc" }, select: { id: true, label: true, value: true } });

export const fetchSections = (): Promise<SectionItem[]> =>
  prisma.section.findMany({
    orderBy: { order: "asc" },
    select: { id: true, label: true, body: true, required: true },
  });

export const fetchPointers = (): Promise<PointerItem[]> =>
  prisma.pointer.findMany({
    orderBy: [{ type: "asc" }, { order: "asc" }],
    select: { id: true, type: true, body: true },
  });

export const fetchPageDescriptionRows = (): Promise<PageDescriptionRow[]> =>
  prisma.pageDescription.findMany({ select: { slug: true, body: true } });

const activeUrl = (link: string, upload: string | null, useUpload: boolean) => (useUpload && upload ? upload : link);

async function fetchProfileImages(): Promise<ProfileImages> {
  const row = await prisma.profile.findUnique({ where: { id: 1 } });
  if (!row) return { headerImage: null, avatarImage: null, useDiscordAvatar: true };
  return {
    headerImage: activeUrl(row.headerLink, row.headerUpload, row.useHeaderUpload) || null,
    avatarImage: activeUrl(row.avatarLink, row.avatarUpload, row.useAvatarUpload) || null,
    useDiscordAvatar: row.useDiscordAvatar,
  };
}

async function createSlotReader() {
  const media = await prisma.media.findMany({ select: { id: true, size: true } });
  const sizes = new Map(media.map((m) => [m.id, m.size]));
  return (link: string, upload: string | null, useUpload: boolean): MediaSlot => ({
    link,
    upload,
    uploadSize: upload ? (sizes.get(mediaId(upload)) ?? 0) : 0,
    useUpload,
  });
}

export async function fetchEditableProfile(): Promise<EditableProfile> {
  const [row, slot] = await Promise.all([prisma.profile.findUnique({ where: { id: 1 } }), createSlotReader()]);
  return {
    avatar: slot(row?.avatarLink ?? "", row?.avatarUpload ?? null, row?.useAvatarUpload ?? false),
    header: slot(row?.headerLink ?? "", row?.headerUpload ?? null, row?.useHeaderUpload ?? false),
    useDiscordAvatar: row?.useDiscordAvatar ?? true,
  };
}

const fetchFavoriteRows = () => prisma.favorite.findMany({ orderBy: [{ section: "asc" }, { order: "asc" }] });

async function fetchFavoriteItems(): Promise<FavoriteItem[]> {
  const rows = await fetchFavoriteRows();
  return rows.map((row) => ({
    id: row.id,
    section: row.section,
    title: row.title,
    caption: row.caption,
    image: activeUrl(row.imageLink, row.imageUpload, row.useImageUpload),
    logo: activeUrl(row.logoLink, row.logoUpload, row.useLogoUpload),
  }));
}

export async function fetchEditableFavorites(): Promise<EditableFavorite[]> {
  const [rows, slot] = await Promise.all([fetchFavoriteRows(), createSlotReader()]);
  return rows.map((row) => ({
    id: row.id,
    section: row.section,
    title: row.title,
    caption: row.caption,
    image: slot(row.imageLink, row.imageUpload, row.useImageUpload),
    logo: slot(row.logoLink, row.logoUpload, row.useLogoUpload),
  }));
}

export async function fetchStorageUsage(): Promise<{ media: number; database: number }> {
  const [media, [database]] = await Promise.all([
    prisma.media.aggregate({ _sum: { size: true } }),
    prisma.$queryRaw<{ size: bigint }[]>`select pg_database_size(current_database()) as size`,
  ]);
  return { media: media._sum.size ?? 0, database: Number(database.size) };
}

const readBadges = unstable_cache(fetchBadges, ["card-content:badges"], { tags: [CONTENT_TAG] });
const readSections = unstable_cache(fetchSections, ["card-content:sections"], { tags: [CONTENT_TAG] });
const readPointers = unstable_cache(fetchPointers, ["card-content:pointers"], { tags: [CONTENT_TAG] });
const readProfileImages = unstable_cache(fetchProfileImages, ["card-content:profile"], { tags: [CONTENT_TAG] });
const readFavoriteItems = unstable_cache(fetchFavoriteItems, ["card-content:favorites"], { tags: [CONTENT_TAG] });
const readPageDescriptions = unstable_cache(fetchPageDescriptionRows, ["card-content:page-descriptions"], {
  tags: [CONTENT_TAG],
});

export async function getHomeContent(): Promise<{
  badges: BadgeItem[];
  sections: SectionItem[];
  byf: PointerItem[];
  dni: PointerItem[];
  profile: ProfileImages;
}> {
  const [badges, sections, pointers, profile] = await Promise.all([
    readBadges(),
    readSections(),
    readPointers(),
    readProfileImages(),
  ]);

  return {
    badges,
    sections,
    byf: pointers.filter((p) => p.type === "byf"),
    dni: pointers.filter((p) => p.type === "dni"),
    profile,
  };
}

export async function getPageDescriptions(page: PageSlot): Promise<Record<PageDescriptionSlug, string>> {
  const rows = await readPageDescriptions();
  const bodyBySlug = new Map(rows.map((r) => [r.slug, r.body]));

  return Object.fromEntries(
    PAGE_DESCRIPTION_SLOTS.filter((s) => s.page === page).map((s) => [s.slug, bodyBySlug.get(s.slug) ?? ""]),
  ) as Record<PageDescriptionSlug, string>;
}

export async function getFavorites(section: FavoriteSectionId): Promise<FavoriteItem[]> {
  return (await readFavoriteItems()).filter((item) => item.section === section);
}
