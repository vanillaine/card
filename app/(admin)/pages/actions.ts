"use server";

import { updateTag } from "next/cache";
import { requiredStr } from "@/lib/admin/form";
import { requireAdmin } from "@/lib/admin/require-admin";
import { prisma } from "@/lib/prisma";
import { CONTENT_TAG } from "@/lib/content";

export async function updatePageDescription(formData: FormData) {
  await requireAdmin();
  const slug = requiredStr(formData, "slug");
  const body = requiredStr(formData, "body");

  await prisma.pageDescription.update({ where: { slug }, data: { body } });
  updateTag(CONTENT_TAG);
}
