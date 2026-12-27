export type MediaKind = "poster" | "logo" | "avatar" | "header";
export type CropRegion = { x: number; y: number; width: number; height: number };
type Size = { width: number; height: number };

export const UPLOAD_MAX_BYTES = 4_000_000;
export const STILL_MAX_BYTES = 450_000;
export const MOTION_MAX_BYTES = 2_500_000;
export const IMPORT_MAX_BYTES = 30_000_000;
export const VIDEO_MAX_SECONDS = 30;
export const DATABASE_MAX_BYTES = 500_000_000;

export const MEDIA_ACCEPT = "image/*,video/*";
export const MEDIA_LIMITS = `Photos of any size, GIFs up to ${UPLOAD_MAX_BYTES / 1_000_000} MB, videos up to ${VIDEO_MAX_SECONDS} seconds.`;

type MediaSpec = { name: string; aspect: number | null; round: boolean; still: Size; motion: Size };

export const MEDIA_SPECS: Record<MediaKind, MediaSpec> = {
  poster: {
    name: "poster",
    aspect: 2 / 3,
    round: false,
    still: { width: 800, height: 1200 },
    motion: { width: 480, height: 720 },
  },
  logo: {
    name: "logo",
    aspect: null,
    round: false,
    still: { width: 600, height: 600 },
    motion: { width: 320, height: 320 },
  },
  avatar: {
    name: "profile picture",
    aspect: 1,
    round: true,
    still: { width: 512, height: 512 },
    motion: { width: 320, height: 320 },
  },
  header: {
    name: "header image",
    aspect: 3,
    round: false,
    still: { width: 1500, height: 500 },
    motion: { width: 1200, height: 400 },
  },
};

const MEDIA_PREFIX = "/api/media/";

export const mediaUrl = (id: string, extension: string) => `${MEDIA_PREFIX}${id}.${extension}`;
export const mediaId = (url: string) => url.slice(MEDIA_PREFIX.length).split(".")[0];
export const isVideoUrl = (url: string) => /\.(mp4|webm)(\?.*)?$/i.test(url);

export function isUsableMediaUrl(value: string): boolean {
  if (value.startsWith("/assets/")) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function fitCrop(source: Size, region: CropRegion, bounds: Size) {
  const width = Math.min(source.width, Math.max(1, Math.round(region.width * source.width)));
  const height = Math.min(source.height, Math.max(1, Math.round(region.height * source.height)));
  const scale = Math.min(1, bounds.width / width, bounds.height / height);
  return {
    crop: {
      left: Math.min(source.width - width, Math.max(0, Math.round(region.x * source.width))),
      top: Math.min(source.height - height, Math.max(0, Math.round(region.y * source.height))),
      width,
      height,
    },
    size: { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) },
  };
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1000))} KB`;
}
