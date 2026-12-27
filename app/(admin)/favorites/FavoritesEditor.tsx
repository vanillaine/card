"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { MediaView } from "@/components/MediaView";
import type { EditableFavorite } from "@/lib/content";
import { FAVORITES_MAX, FAVORITES_MIN, type FavoriteSectionConfig } from "@/lib/content-schema";
import { RowActions } from "../dashboard/RowActions";
import { EditorCard } from "../EditorCard";
import { deleteFavorite, moveFavorite } from "./actions";
import { FavoriteDialog } from "./FavoriteDialog";

const TILE_FOCUS = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function FavoritesEditor({
  config,
  items,
  index,
}: {
  config: FavoriteSectionConfig;
  items: EditableFavorite[];
  index: number;
}) {
  const [target, setTarget] = useState<EditableFavorite | "new" | null>(null);

  return (
    <EditorCard
      title={config.label}
      index={index}
      description={`${items.length} of ${FAVORITES_MAX}. Click one to edit it.${items.length <= FAVORITES_MIN ? " The last one can't be deleted." : ""}`}
    >
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-x-3 gap-y-5">
        {items.map((item, i) => (
          <li key={item.id} className="flex min-w-0 flex-col gap-1.5">
            <button
              type="button"
              aria-label={`Edit ${item.title}`}
              className={`group rounded ${TILE_FOCUS}`}
              onClick={() => setTarget(item)}
            >
              <MediaView
                src={(item.image.useUpload && item.image.upload) || item.image.link}
                alt=""
                className="aspect-[2/3] w-full rounded border border-border object-cover transition-[filter] group-hover:brightness-110"
              />
            </button>
            <div className="min-w-0">
              <div className="truncate text-label font-semibold">{item.title}</div>
              <div className="truncate text-caption text-muted-foreground">{item.caption || "\u00a0"}</div>
            </div>
            <RowActions
              id={item.id}
              name={item.title}
              hidden={{ section: config.section }}
              moveAction={moveFavorite}
              deleteAction={deleteFavorite}
              canMoveUp={i > 0}
              canMoveDown={i < items.length - 1}
              canDelete={items.length > FAVORITES_MIN}
              horizontal
            />
          </li>
        ))}
        {items.length < FAVORITES_MAX && (
          <li>
            <button
              type="button"
              className={`flex aspect-[2/3] w-full flex-col items-center justify-center gap-2 rounded border border-dashed border-border-strong text-label text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${TILE_FOCUS}`}
              onClick={() => setTarget("new")}
            >
              <Plus className="size-5" />
              Add {config.noun}
            </button>
          </li>
        )}
      </ul>
      <FavoriteDialog config={config} target={target} onClose={() => setTarget(null)} />
    </EditorCard>
  );
}
