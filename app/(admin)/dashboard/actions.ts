"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/require-admin";
import { prisma } from "@/lib/prisma";
import { CONTENT_TAG, fetchEditableProfile } from "@/lib/content";
import { requiredStr, str } from "@/lib/admin/form";
import { saveSlots } from "@/lib/admin/media";
import { swapWithNeighbor } from "@/lib/admin/reorder";
import type { PointerType, Prisma } from "@/generated/prisma/client";

async function saveProfile(data: Prisma.ProfileUpdateInput & Prisma.ProfileCreateInput) {
  await prisma.profile.upsert({ where: { id: 1 }, create: { ...data, id: 1 }, update: data });
}

export async function saveProfileMedia(formData: FormData) {
  await requireAdmin();
  const kind = str(formData, "kind") === "header" ? "header" : "avatar";
  const { avatar, header } = await fetchEditableProfile();
  const current = kind === "header" ? header : avatar;

  await saveSlots(formData, [{ field: "media", kind, current, required: false }], ([{ link, upload, useUpload }]) =>
    saveProfile(
      kind === "header"
        ? { headerLink: link, headerUpload: upload, useHeaderUpload: useUpload }
        : { avatarLink: link, avatarUpload: upload, useAvatarUpload: useUpload },
    ),
  );
  updateTag(CONTENT_TAG);
}

export async function setUseDiscordAvatar(formData: FormData) {
  await requireAdmin();
  await saveProfile({ useDiscordAvatar: str(formData, "enabled") === "true" });
  updateTag(CONTENT_TAG);
}

export async function createBadge(formData: FormData) {
  await requireAdmin();
  const label = requiredStr(formData, "label");
  const value = requiredStr(formData, "value");

  const last = await prisma.badge.findFirst({ orderBy: { order: "desc" } });
  await prisma.badge.create({ data: { label, value, order: (last?.order ?? -1) + 1 } });
  updateTag(CONTENT_TAG);
}

export async function updateBadge(formData: FormData) {
  await requireAdmin();
  const id = requiredStr(formData, "id");
  const label = requiredStr(formData, "label");
  const value = requiredStr(formData, "value");

  await prisma.badge.update({ where: { id }, data: { label, value } });
  updateTag(CONTENT_TAG);
}

export async function deleteBadge(formData: FormData) {
  await requireAdmin();
  const id = requiredStr(formData, "id");

  await prisma.badge.delete({ where: { id } });
  updateTag(CONTENT_TAG);
}

export async function moveBadge(formData: FormData) {
  await requireAdmin();
  const id = requiredStr(formData, "id");
  const direction = str(formData, "direction");

  const badges = await prisma.badge.findMany({ orderBy: { order: "asc" } });
  await swapWithNeighbor(prisma.badge, badges, id, direction);
  updateTag(CONTENT_TAG);
}

export async function createSection(formData: FormData) {
  await requireAdmin();
  const label = requiredStr(formData, "label");
  const body = requiredStr(formData, "body");

  const last = await prisma.section.findFirst({ orderBy: { order: "desc" } });
  await prisma.section.create({ data: { label, body, order: (last?.order ?? -1) + 1, required: false } });
  updateTag(CONTENT_TAG);
}

export async function updateSection(formData: FormData) {
  await requireAdmin();
  const id = requiredStr(formData, "id");
  const label = requiredStr(formData, "label");
  const body = requiredStr(formData, "body");

  await prisma.section.update({ where: { id }, data: { label, body } });
  updateTag(CONTENT_TAG);
}

export async function deleteSection(formData: FormData) {
  await requireAdmin();
  const id = requiredStr(formData, "id");

  const section = await prisma.section.findUniqueOrThrow({ where: { id } });
  if (section.required) throw new Error("This section has to stay");

  await prisma.section.delete({ where: { id } });
  updateTag(CONTENT_TAG);
}

export async function moveSection(formData: FormData) {
  await requireAdmin();
  const id = requiredStr(formData, "id");
  const direction = str(formData, "direction");

  const sections = await prisma.section.findMany({ orderBy: { order: "asc" } });
  await swapWithNeighbor(prisma.section, sections, id, direction);
  updateTag(CONTENT_TAG);
}

export async function createPointer(formData: FormData) {
  await requireAdmin();
  const type = str(formData, "type") as PointerType;
  const body = requiredStr(formData, "body");
  if (type !== "byf" && type !== "dni") throw new Error("Unknown list");

  const last = await prisma.pointer.findFirst({ where: { type }, orderBy: { order: "desc" } });
  await prisma.pointer.create({ data: { type, body, order: (last?.order ?? -1) + 1 } });
  updateTag(CONTENT_TAG);
}

export async function updatePointer(formData: FormData) {
  await requireAdmin();
  const id = requiredStr(formData, "id");
  const body = requiredStr(formData, "body");

  await prisma.pointer.update({ where: { id }, data: { body } });
  updateTag(CONTENT_TAG);
}

export async function deletePointer(formData: FormData) {
  await requireAdmin();
  const id = requiredStr(formData, "id");

  const pointer = await prisma.pointer.findUniqueOrThrow({ where: { id } });

  const remaining = await prisma.pointer.count({ where: { type: pointer.type } });
  if (remaining <= 1) throw new Error("The last point has to stay");

  await prisma.pointer.delete({ where: { id } });
  updateTag(CONTENT_TAG);
}

export async function movePointer(formData: FormData) {
  await requireAdmin();
  const id = requiredStr(formData, "id");
  const type = str(formData, "type") as PointerType;
  const direction = str(formData, "direction");

  const pointers = await prisma.pointer.findMany({ where: { type }, orderBy: { order: "asc" } });
  await swapWithNeighbor(prisma.pointer, pointers, id, direction);
  updateTag(CONTENT_TAG);
}
