"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EditableFavorite } from "@/lib/content";
import type { FavoriteSectionConfig } from "@/lib/content-schema";
import { MEDIA_LIMITS, UPLOAD_MAX_BYTES } from "@/lib/media-spec";
import { MediaError } from "@/lib/prepare-media";
import { useServerAction } from "../use-server-action";
import { createFavorite, updateFavorite } from "./actions";
import { appendMedia, isFilled, MediaField, toMediaValue } from "../MediaField";
import { SuggestionSearch } from "./SuggestionSearch";

function FavoriteForm({
  config,
  item,
  onDone,
}: {
  config: FavoriteSectionConfig;
  item: EditableFavorite | null;
  onDone: () => void;
}) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [caption, setCaption] = useState(item?.caption ?? "");
  const [image, setImage] = useState(toMediaValue(item?.image));
  const [logo, setLogo] = useState(toMediaValue(item?.logo));
  const { pending, run } = useServerAction(item ? updateFavorite : createFavorite);
  const complete = title.trim() !== "" && isFilled(image) && (!config.idol || isFilled(logo));

  function submit() {
    run(
      async () => {
        const formData = new FormData();
        if (item) formData.set("id", item.id);
        formData.set("section", config.section);
        formData.set("title", title);
        formData.set("caption", caption);
        let bytes = await appendMedia(formData, "image", image, "poster");
        if (config.idol) bytes += await appendMedia(formData, "logo", logo, "logo");
        if (bytes > UPLOAD_MAX_BYTES)
          throw new MediaError("Both files together are too big for one save. Save one first, then add the other.");
        return formData;
      },
      { success: item ? `Saved ${title}` : `Added ${title}`, onSuccess: onDone },
    );
  }

  return (
    <>
      <DialogTitle>{item ? `Edit ${item.title}` : `Add to ${config.label}`}</DialogTitle>
      {config.searchable && (
        <SuggestionSearch
          config={config}
          onPick={(suggestion) => {
            setTitle(suggestion.title);
            setCaption(suggestion.caption);
            setImage({ ...image, link: suggestion.image, useUpload: false });
          }}
        />
      )}
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (complete) submit();
        }}
      >
        <MediaField
          kind="poster"
          label={config.idol ? "Photo" : "Poster"}
          hint={config.idol ? `Shown on hover. ${MEDIA_LIMITS}` : MEDIA_LIMITS}
          value={image}
          onChange={setImage}
          previewClassName="aspect-[2/3] rounded"
        />
        {config.idol && (
          <MediaField
            kind="logo"
            label="Logo"
            hint="Shown first, on a white card."
            value={logo}
            onChange={setLogo}
            previewClassName="aspect-[2/3] rounded bg-white p-1.5 *:object-contain"
          />
        )}
        <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="favorite-title">{config.titleLabel}</Label>
            <Input id="favorite-title" value={title} onChange={(event) => setTitle(event.target.value)} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="favorite-caption">{config.captionLabel}</Label>
            <Input
              id="favorite-caption"
              value={caption}
              placeholder={config.captionHint}
              onChange={(event) => setCaption(event.target.value)}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" className="px-4" disabled={pending} onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" variant="gold" className="px-4" disabled={pending || !complete}>
            {pending
              ? image.picked?.video || logo.picked?.video
                ? "Converting…"
                : "Saving…"
              : item
                ? "Save changes"
                : "Add"}
          </Button>
        </div>
      </form>
    </>
  );
}

export function FavoriteDialog({
  config,
  target,
  onClose,
}: {
  config: FavoriteSectionConfig;
  target: EditableFavorite | "new" | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={target !== null} disablePointerDismissal onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {target && <FavoriteForm config={config} item={target === "new" ? null : target} onDone={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
