"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Crop, Upload } from "lucide-react";
import { toast } from "sonner";
import { MediaView } from "@/components/MediaView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MediaSlot } from "@/lib/content";
import { formatBytes, isVideoUrl, MEDIA_ACCEPT, type CropRegion, type MediaKind } from "@/lib/media-spec";
import { finishMedia, importMedia, pickMedia, type PickedMedia } from "@/lib/prepare-media";
import { cn } from "@/lib/utils";
import { MediaCropDialog } from "./MediaCropDialog";

export type MediaValue = MediaSlot & { picked: PickedMedia | null };

const EMPTY: MediaSlot = { link: "", upload: null, uploadSize: 0, useUpload: false };

export const toMediaValue = (slot: MediaSlot = EMPTY): MediaValue => ({ ...slot, picked: null });
export const isFilled = (value: MediaValue) =>
  value.useUpload ? value.picked !== null || value.upload !== null : value.link !== "";

function uploadStatus({ picked, upload, uploadSize }: MediaValue): string {
  if (picked) return upload ? "New file, replaces the current one when you save" : "New file, saved with the rest";
  if (upload) return `${isVideoUrl(upload) ? "Video" : "Image"}, ${formatBytes(uploadSize)}`;
  return "Nothing uploaded yet";
}

export async function appendMedia(formData: FormData, field: string, value: MediaValue, kind: MediaKind) {
  formData.set(`${field}Link`, value.link);
  formData.set(`${field}Source`, value.useUpload ? "upload" : "link");
  if (!value.picked) return 0;

  const { region, video } = value.picked;
  const file = await finishMedia(value.picked, kind);
  formData.set(`${field}File`, file);
  if (region && !video) formData.set(`${field}Region`, [region.x, region.y, region.width, region.height].join(","));
  return file.size;
}

const croppedStyle = ({ x, y, width, height }: CropRegion): CSSProperties => ({
  position: "absolute",
  maxWidth: "none",
  width: `${100 / width}%`,
  height: `${100 / height}%`,
  left: `${(-x / width) * 100}%`,
  top: `${(-y / height) * 100}%`,
  objectFit: "fill",
});

export function MediaField({
  kind,
  label,
  labelHidden,
  hint,
  value,
  onChange,
  previewClassName,
  stacked,
}: {
  kind: MediaKind;
  label: string;
  labelHidden?: boolean;
  hint?: string;
  value: MediaValue;
  onChange: (value: MediaValue) => void;
  previewClassName?: string;
  stacked?: boolean;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [brokenSrc, setBrokenSrc] = useState("");
  const [cropping, setCropping] = useState<PickedMedia | null>(null);
  const [importing, setImporting] = useState(false);
  const { picked, upload, useUpload } = value;
  const hasUpload = picked !== null || upload !== null;
  const src = useUpload ? (picked?.preview ?? upload ?? "") : value.link;
  const pickedPreview = picked?.preview;

  useEffect(() => {
    if (!pickedPreview) return;
    return () => URL.revokeObjectURL(pickedPreview);
  }, [pickedPreview]);

  async function openCrop(load: () => Promise<PickedMedia>) {
    setImporting(true);
    try {
      setCropping(await load());
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setImporting(false);
    }
  }

  function closeCrop() {
    if (cropping && cropping.preview !== picked?.preview) URL.revokeObjectURL(cropping.preview);
    setCropping(null);
  }

  function applyCrop(region: CropRegion) {
    if (!cropping) return;
    onChange({ ...value, picked: { ...cropping, region }, useUpload: true });
    setCropping(null);
  }

  return (
    <fieldset className={cn("flex w-full min-w-0 items-start gap-4", stacked && "flex-col")}>
      <legend className={cn("mb-2 text-label font-semibold", labelHidden && "sr-only")}>{label}</legend>
      <div
        className={cn(
          "relative w-20 shrink-0 overflow-hidden border border-border bg-muted *:size-full *:object-cover",
          previewClassName,
        )}
      >
        {src && (
          <MediaView
            key={src}
            src={src}
            alt=""
            style={useUpload && picked?.region && kind !== "logo" ? croppedStyle(picked.region) : undefined}
            video={useUpload && picked ? picked.video : undefined}
            onError={() => setBrokenSrc(src)}
          />
        )}
      </div>
      <div className={cn("flex min-w-0 flex-1 flex-col gap-3", stacked && "w-full")}>
        <div className="flex flex-col gap-1.5">
          <label className="flex w-fit items-center gap-2 text-label">
            <input
              type="radio"
              name={id}
              checked={!useUpload}
              className="size-4 accent-gold"
              onChange={() => onChange({ ...value, useUpload: false })}
            />
            Use a link
          </label>
          <Input
            value={value.link}
            aria-label={`${label} link`}
            placeholder="https://…"
            inputMode="url"
            disabled={useUpload}
            onChange={(event) => onChange({ ...value, link: event.target.value.trim() })}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-fit border-border px-3"
            disabled={useUpload || !value.link || importing}
            onClick={() => openCrop(() => importMedia(value.link))}
          >
            <Crop />
            {importing && !useUpload ? "Getting the file…" : "Copy from link and crop"}
          </Button>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={cn("flex w-fit items-center gap-2 text-label", !hasUpload && "text-muted-foreground")}>
            <input
              type="radio"
              name={id}
              checked={useUpload}
              disabled={!hasUpload}
              className="size-4 accent-gold"
              onChange={() => onChange({ ...value, useUpload: true })}
            />
            Use an uploaded file
          </label>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="border-border px-3"
              onClick={() => inputRef.current?.click()}
            >
              <Upload />
              {hasUpload ? "Replace file" : "Upload file"}
            </Button>
            {hasUpload && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="border-border px-3"
                disabled={!useUpload || importing}
                onClick={() => openCrop(async () => picked ?? importMedia(upload ?? ""))}
              >
                <Crop />
                Crop
              </Button>
            )}
            <span className={cn("text-caption text-muted-foreground", !useUpload && "opacity-70")}>
              {uploadStatus(value)}
            </span>
          </div>
        </div>
        {src && brokenSrc === src ? (
          <p role="alert" className="text-caption text-destructive-soft-foreground">
            This doesn&apos;t open as an image or video, so it would show up broken on the site.
          </p>
        ) : (
          hint && <p className="text-caption text-muted-foreground">{hint}</p>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={MEDIA_ACCEPT}
        aria-label={`${label} file`}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) openCrop(() => pickMedia(file));
          event.target.value = "";
        }}
      />
      <MediaCropDialog media={cropping} kind={kind} onApply={applyCrop} onClose={closeCrop} />
    </fieldset>
  );
}
