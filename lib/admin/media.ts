import sharp from "sharp";
import {
  fitCrop,
  isUsableMediaUrl,
  MEDIA_SPECS,
  mediaId,
  mediaUrl,
  MOTION_MAX_BYTES,
  STILL_MAX_BYTES,
  UPLOAD_MAX_BYTES,
  type CropRegion,
  type MediaKind,
} from "@/lib/media-spec";
import { prisma } from "@/lib/prisma";

const IMAGE_FORMATS = ["jpeg", "png", "webp", "gif"];
const QUALITIES = [82, 68, 52, 36];

const isUpload = (value: FormDataEntryValue | null): value is File => value instanceof File && value.size > 0;

function videoType(data: Buffer): "mp4" | "webm" | null {
  if (data.toString("latin1", 4, 8) === "ftyp") return "mp4";
  if (data.readUInt32BE(0) === 0x1a45dfa3) return "webm";
  return null;
}

async function toWebp(data: Buffer, kind: MediaKind, region: CropRegion): Promise<Buffer> {
  const { format, pages = 1 } = await sharp(data).metadata();
  if (!format || !IMAGE_FORMATS.includes(format)) throw new Error("Unsupported image format");

  const animated = pages > 1;
  const upright = animated ? data : await sharp(data).autoOrient().toBuffer();
  const { width, height, pageHeight } = await sharp(upright, { animated }).metadata();
  const source = { width, height: pageHeight ?? height };
  const spec = MEDIA_SPECS[kind];
  const { crop, size } = fitCrop(source, region, animated ? spec.motion : spec.still);
  const image = sharp(upright, { animated })
    .extract(crop)
    .resize({ ...size, fit: "fill" });

  const maxBytes = animated ? MOTION_MAX_BYTES : STILL_MAX_BYTES;
  for (const quality of QUALITIES) {
    const output = await image.clone().webp({ quality }).toBuffer();
    if (output.length <= maxBytes) return output;
  }
  throw new Error("Image is too large");
}

async function storeMedia(file: File, kind: MediaKind, region: CropRegion): Promise<string> {
  if (file.size > UPLOAD_MAX_BYTES) throw new Error("File is too large");

  const source = Buffer.from(await file.arrayBuffer());
  if (source.length < 12) throw new Error("File is not an image or a video");
  const video = videoType(source);
  if (video && source.length > MOTION_MAX_BYTES) throw new Error("Video is too large");

  const data = new Uint8Array(video ? source : await toWebp(source, kind, region));
  const { id } = await prisma.media.create({
    data: { data, size: data.length, contentType: video ? `video/${video}` : "image/webp" },
    select: { id: true },
  });
  return mediaUrl(id, video ?? "webp");
}

export async function deleteMedia(...urls: (string | null)[]) {
  const ids = urls.filter((url) => url !== null).map(mediaId);
  if (ids.length === 0) return;
  try {
    await prisma.media.deleteMany({ where: { id: { in: ids } } });
  } catch (error) {
    console.error("Deleting unused media failed:", error);
  }
}

function readRegion(value: FormDataEntryValue | null): CropRegion {
  const [x, y, width, height] = String(value ?? "")
    .split(",")
    .map(Number);
  const valid = [x, y, width, height].every(Number.isFinite) && width > 0 && height > 0;
  return valid ? { x, y, width, height } : { x: 0, y: 0, width: 1, height: 1 };
}

export type StoredSlot = { link: string; upload: string | null; useUpload: boolean };

export const EMPTY_SLOT: StoredSlot = { link: "", upload: null, useUpload: false };

type SlotRequest = { field: string; kind: MediaKind; current: StoredSlot; required: boolean };

function checkSlot(formData: FormData, { field, current, required }: SlotRequest) {
  const link = String(formData.get(`${field}Link`) ?? "").trim();
  const useUpload = formData.get(`${field}Source`) === "upload";
  const value = formData.get(`${field}File`);
  const file = isUpload(value) ? value : null;

  if (link && link !== current.link && !isUsableMediaUrl(link)) throw new Error(`Unusable ${field} link`);
  if (useUpload && !file && !current.upload) throw new Error(`Missing ${field} file`);
  if (required && !useUpload && !link) throw new Error(`Missing ${field} link`);
  return { link, useUpload, file };
}

export async function saveSlots(
  formData: FormData,
  requests: SlotRequest[],
  save: (slots: StoredSlot[]) => Promise<unknown>,
) {
  const checked = requests.map((request) => ({ ...request, ...checkSlot(formData, request) }));
  const added: string[] = [];
  const replaced: (string | null)[] = [];

  try {
    const slots: StoredSlot[] = [];
    for (const { field, kind, current, link, useUpload, file } of checked) {
      let upload = current.upload;
      if (file) {
        upload = await storeMedia(file, kind, readRegion(formData.get(`${field}Region`)));
        added.push(upload);
        replaced.push(current.upload);
      }
      slots.push({ link, upload, useUpload });
    }
    await save(slots);
  } catch (error) {
    await deleteMedia(...added);
    throw error;
  }
  await deleteMedia(...replaced);
}
