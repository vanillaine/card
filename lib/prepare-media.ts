import {
  fitCrop,
  IMPORT_MAX_BYTES,
  MEDIA_SPECS,
  MOTION_MAX_BYTES,
  UPLOAD_MAX_BYTES,
  VIDEO_MAX_SECONDS,
  type CropRegion,
  type MediaKind,
} from "@/lib/media-spec";

export type PickedMedia = { file: Blob; preview: string; video: boolean; region: CropRegion | null };

export class MediaError extends Error {}

const DIRECT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const REDRAWN_EDGE = 2400;
const WHOLE: CropRegion = { x: 0, y: 0, width: 1, height: 1 };
const MAX_BITRATE = 1_500_000;
const BITRATE_STEPS = [0.9, 0.65, 0.45];

const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);

async function openImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

async function redrawPhoto(file: Blob, image: HTMLImageElement): Promise<Blob> {
  const width = image.naturalWidth || REDRAWN_EDGE;
  const height = image.naturalHeight || REDRAWN_EDGE;
  const fitted = REDRAWN_EDGE / Math.max(width, height);
  const scale = file.type === "image/svg+xml" ? fitted : Math.min(1, fitted);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);

  for (const type of ["image/webp", "image/jpeg"]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
    if (blob && blob.size <= UPLOAD_MAX_BYTES) return blob;
  }
  throw new MediaError("That photo is too large. Try a smaller one.");
}

export async function pickMedia(file: Blob): Promise<PickedMedia> {
  const url = URL.createObjectURL(file);
  if (file.type.startsWith("video/")) return { file, preview: url, video: true, region: null };

  try {
    const image = await openImage(url);
    const tooBig = file.size > UPLOAD_MAX_BYTES;
    if (tooBig && file.type === "image/gif")
      throw new MediaError(
        `That GIF is over ${UPLOAD_MAX_BYTES / 1_000_000} MB. Save it as a video (MP4) and upload that instead.`,
      );
    if (!tooBig && DIRECT_TYPES.includes(file.type)) return { file, preview: url, video: false, region: null };

    const redrawn = await redrawPhoto(file, image);
    URL.revokeObjectURL(url);
    return { file: redrawn, preview: URL.createObjectURL(redrawn), video: false, region: null };
  } catch (error) {
    URL.revokeObjectURL(url);
    if (error instanceof MediaError) throw error;
    throw new MediaError("That file couldn't be opened. Try a JPG, PNG, WebP, GIF, or MP4.");
  }
}

const IMPORT_ERRORS: Record<number, string> = {
  400: "That link can't be used. It needs to start with https://.",
  413: `That file is over ${IMPORT_MAX_BYTES / 1_000_000} MB. Download it and shrink it first.`,
  415: "That link opens a page, not an image or video. Copy the address of the image itself.",
};

export async function importMedia(link: string): Promise<PickedMedia> {
  const failed = "That site didn't hand over the file. Save it to your device and upload it instead.";
  let blob: Blob;
  try {
    const response = link.startsWith("/")
      ? await fetch(link)
      : await fetch("/api/admin/import-media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: link }),
        });
    if (!response.ok) throw new MediaError(IMPORT_ERRORS[response.status] ?? failed);
    blob = await response.blob();
  } catch (error) {
    throw error instanceof MediaError ? error : new MediaError(failed);
  }
  return pickMedia(blob);
}

async function compressVideo({ file, region }: PickedMedia, kind: MediaKind): Promise<Blob> {
  const media = await import("mediabunny");
  const unreadable = new MediaError("This browser can't convert that video. Try an MP4, or use Chrome or Edge.");
  const spec = MEDIA_SPECS[kind];

  for (const step of BITRATE_STEPS) {
    const input = new media.Input({ source: new media.BlobSource(file), formats: media.ALL_FORMATS });
    try {
      const track = await input.getPrimaryVideoTrack();
      if (!track) throw unreadable;

      const duration = await input.computeDuration();
      if (duration > VIDEO_MAX_SECONDS + 0.5)
        throw new MediaError(`That video is ${Math.round(duration)} seconds long. Keep it under ${VIDEO_MAX_SECONDS}.`);

      const source = { width: await track.getDisplayWidth(), height: await track.getDisplayHeight() };
      const { crop, size: fitted } = fitCrop(source, region ?? WHOLE, spec.motion);
      const size = { width: even(fitted.width), height: even(fitted.height) };
      const codec = await media.getFirstEncodableVideoCodec(["avc", "vp9", "vp8"], size);
      if (!codec) throw unreadable;

      const target = new media.BufferTarget();
      const output = new media.Output({
        target,
        format: codec === "avc" ? new media.Mp4OutputFormat({ fastStart: "in-memory" }) : new media.WebMOutputFormat(),
      });
      const bitrate = Math.min(MAX_BITRATE, (MOTION_MAX_BYTES * 8) / Math.max(1, duration)) * step;
      const conversion = await media.Conversion.init({
        input,
        output,
        tracks: "primary",
        video: {
          ...size,
          crop,
          fit: "fill",
          codec,
          quality: new media.Quality({ bitrate: Math.round(bitrate) }),
          forceTranscode: true,
          allowTransformationMetadata: false,
        },
        audio: { discard: true },
      });
      if (!conversion.isValid) throw unreadable;

      await conversion.execute();
      if (target.buffer && target.buffer.byteLength <= MOTION_MAX_BYTES)
        return new Blob([target.buffer], { type: codec === "avc" ? "video/mp4" : "video/webm" });
    } catch (error) {
      throw error instanceof MediaError ? error : unreadable;
    } finally {
      input.dispose();
    }
  }
  throw new MediaError("That video is still too large after shrinking. Try a shorter one.");
}

export const finishMedia = async (picked: PickedMedia, kind: MediaKind): Promise<Blob> =>
  picked.video ? compressVideo(picked, kind) : picked.file;
