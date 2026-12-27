"use client";

import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { EditableProfile, MediaSlot } from "@/lib/content";
import { MEDIA_LIMITS } from "@/lib/media-spec";
import { EditorCard } from "../EditorCard";
import { appendMedia, isFilled, MediaField, toMediaValue } from "../MediaField";
import { useServerAction } from "../use-server-action";
import { saveProfileMedia, setUseDiscordAvatar } from "./actions";

function ProfileMediaForm({
  kind,
  name,
  slot,
  emptyNote,
  previewClassName,
  stacked,
}: {
  kind: "avatar" | "header";
  name: string;
  slot: MediaSlot;
  emptyNote: string;
  previewClassName: string;
  stacked?: boolean;
}) {
  const [value, setValue] = useState(() => toMediaValue(slot));
  const { pending, run } = useServerAction(saveProfileMedia);
  const dirty = value.picked !== null || value.link !== slot.link || value.useUpload !== slot.useUpload;

  function submit() {
    run(
      async () => {
        const formData = new FormData();
        formData.set("kind", kind);
        await appendMedia(formData, "media", value, kind);
        return formData;
      },
      { success: `Saved the ${name}` },
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <MediaField
        kind={kind}
        label={name}
        labelHidden
        hint={isFilled(value) ? MEDIA_LIMITS : emptyNote}
        value={value}
        onChange={setValue}
        previewClassName={previewClassName}
        stacked={stacked}
      />
      {dirty && (
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            className="px-4"
            disabled={pending}
            onClick={() => setValue(toMediaValue(slot))}
          >
            Discard
          </Button>
          <Button type="submit" variant="gold" className="px-4" disabled={pending}>
            {pending ? (value.picked?.video ? "Converting…" : "Saving…") : "Save changes"}
          </Button>
        </div>
      )}
    </form>
  );
}

function DiscordAvatarToggle({ enabled, locked }: { enabled: boolean; locked: boolean }) {
  const [, startTransition] = useTransition();
  const [checked, setChecked] = useOptimistic(enabled);

  function toggle(next: boolean) {
    startTransition(async () => {
      setChecked(next);
      try {
        const formData = new FormData();
        formData.set("enabled", String(next));
        await setUseDiscordAvatar(formData);
        toast.success(next ? "Showing your Discord picture" : "Showing your own picture");
      } catch {
        toast.error("Couldn't save the change. Try again.");
      }
    });
  }

  return (
    <label className="flex items-center justify-between gap-4 border-t border-dashed border-border pt-5">
      <span>
        <span className="block text-label font-semibold">Use my Discord picture</span>
        <span className="mt-0.5 block text-caption text-muted-foreground">
          {locked
            ? "Save a picture first to be able to turn this off."
            : "When on, your Discord picture covers the one above. Yours still shows if Discord can't be reached."}
        </span>
      </span>
      <Switch checked={locked || checked} disabled={locked} onCheckedChange={toggle} />
    </label>
  );
}

export function ProfileImagesEditor({ profile, index }: { profile: EditableProfile; index: number }) {
  const { avatar, header, useDiscordAvatar } = profile;

  return (
    <>
      <EditorCard title="Profile picture" index={index} description="Square, shown as a circle.">
        <ProfileMediaForm
          key={JSON.stringify(avatar)}
          kind="avatar"
          name="profile picture"
          slot={avatar}
          emptyNote="Leave the link empty to always show your Discord picture."
          previewClassName="size-28 rounded-full max-md:size-20"
        />
        <DiscordAvatarToggle enabled={useDiscordAvatar} locked={!isFilled(toMediaValue(avatar))} />
      </EditorCard>

      <EditorCard
        title="Header image"
        index={index + 1}
        description="Best at 1500 × 500 px (3:1), the same as a Twitter header."
      >
        <ProfileMediaForm
          key={JSON.stringify(header)}
          kind="header"
          name="header image"
          slot={header}
          emptyNote="Leave the link empty for the plain header."
          previewClassName="profile-header-empty aspect-[3/1] w-full rounded-md"
          stacked
        />
      </EditorCard>
    </>
  );
}
