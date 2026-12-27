"use client";

import { MediaView } from "./MediaView";
import { PosterGallery } from "./PosterGallery";

export type PosterEntry = {
  title: string;
  topLabel: string;
  image: string;
};

export default function PosterGrid({ items }: { items: readonly PosterEntry[] }) {
  return (
    <PosterGallery items={items} itemKey={(item, i) => `${item.title}-${i}`}>
      {(item) => (
        <>
          {item.image ? (
            <MediaView src={item.image} alt={item.title} loading="lazy" />
          ) : (
            <div className="size-full bg-muted" />
          )}
          <div className="poster-overlay">
            <span className="poster-top">{item.topLabel}</span>
            <span className="poster-bottom">{item.title}</span>
          </div>
        </>
      )}
    </PosterGallery>
  );
}
