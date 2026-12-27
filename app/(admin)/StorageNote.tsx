import { fetchStorageUsage } from "@/lib/content";
import { DATABASE_MAX_BYTES, formatBytes, MEDIA_LIMITS, MOTION_MAX_BYTES, STILL_MAX_BYTES } from "@/lib/media-spec";

export async function StorageNote() {
  const { media, database } = await fetchStorageUsage();
  const percent = Math.min(100, (database / DATABASE_MAX_BYTES) * 100);

  return (
    <section aria-label="Upload limits" className="rounded-md border border-border bg-card p-6 max-md:p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-label">
        <span className="font-semibold">Storage</span>
        <span className="text-foreground-2 tabular-nums">
          {formatBytes(database)} of {formatBytes(DATABASE_MAX_BYTES)}, uploads take {formatBytes(media)}
        </span>
      </div>
      <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/15">
        <div className="h-full rounded-full bg-gold" style={{ width: `${Math.max(1, percent)}%` }} />
      </div>
      <p className="mt-3 text-caption text-muted-foreground">
        {MEDIA_LIMITS} Vercel refuses anything over 4.5 MB per save, so files are made smaller first: photos to a WebP
        of at most {formatBytes(STILL_MAX_BYTES)}, GIFs to a moving WebP and videos to a silent MP4 of at most{" "}
        {formatBytes(MOTION_MAX_BYTES)}. Links are shown as they are.
      </p>
    </section>
  );
}
