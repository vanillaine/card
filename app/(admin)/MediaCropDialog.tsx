"use client";

import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { MEDIA_SPECS, type CropRegion, type MediaKind } from "@/lib/media-spec";
import type { PickedMedia } from "@/lib/prepare-media";

const MAX_ZOOM = 5;

const toRegion = ({ x, y, width, height }: Area): CropRegion => ({
  x: x / 100,
  y: y / 100,
  width: width / 100,
  height: height / 100,
});

const toArea = ({ x, y, width, height }: CropRegion): Area => ({
  x: x * 100,
  y: y * 100,
  width: width * 100,
  height: height * 100,
});

function CropForm({
  media,
  kind,
  onApply,
  onCancel,
}: {
  media: PickedMedia;
  kind: MediaKind;
  onApply: (region: CropRegion) => void;
  onCancel: () => void;
}) {
  const spec = MEDIA_SPECS[kind];
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(spec.aspect ?? 1);
  const [region, setRegion] = useState<CropRegion | null>(null);
  const [failed, setFailed] = useState(false);

  return (
    <>
      <DialogTitle>Crop the {spec.name}</DialogTitle>
      <div className="relative h-[min(26rem,55dvh)] overflow-hidden rounded-md bg-black">
        <Cropper
          image={media.video ? undefined : media.preview}
          video={media.video ? media.preview : undefined}
          crop={crop}
          zoom={zoom}
          maxZoom={MAX_ZOOM}
          aspect={aspect}
          cropShape={spec.round ? "round" : "rect"}
          showGrid={!spec.round}
          classes={{ cropAreaClassName: spec.round ? "rounded-full" : undefined }}
          initialCroppedAreaPercentages={media.region ? toArea(media.region) : undefined}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(area) => setRegion(toRegion(area))}
          onMediaLoaded={(size) => {
            if (spec.aspect === null) setAspect(size.naturalWidth / size.naturalHeight);
          }}
          mediaProps={{ onError: () => setFailed(true) }}
        />
      </div>
      {failed ? (
        <p role="alert" className="text-caption text-destructive-soft-foreground">
          This browser can&apos;t show that file. Try a JPG, PNG, WebP, GIF, or MP4.
        </p>
      ) : (
        <label className="flex items-center gap-4 text-label">
          Zoom
          <input
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            className="min-w-0 flex-1 accent-gold"
          />
        </label>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" className="px-4" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="gold"
          className="px-4"
          disabled={!region || failed}
          onClick={() => region && onApply(region)}
        >
          Use this crop
        </Button>
      </div>
    </>
  );
}

export function MediaCropDialog({
  media,
  kind,
  onApply,
  onClose,
}: {
  media: PickedMedia | null;
  kind: MediaKind;
  onApply: (region: CropRegion) => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={media !== null} disablePointerDismissal onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {media && <CropForm media={media} kind={kind} onApply={onApply} onCancel={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
