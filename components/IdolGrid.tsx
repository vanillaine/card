"use client";

import { MediaView } from "./MediaView";
import { PosterGallery } from "./PosterGallery";

type IdolEntry = { id: string; title: string; caption: string; image: string; logo: string };

export default function IdolGrid({ items }: { items: readonly IdolEntry[] }) {
  return (
    <PosterGallery items={items} itemKey={(idol) => idol.id} itemClassName="idol-item">
      {(idol) => (
        <>
          <MediaView className="idol-photo" src={idol.image} alt={idol.title} loading="lazy" />
          <div className="idol-logo-wrapper">
            {idol.logo && (
              <MediaView className="idol-logo" src={idol.logo} alt={idol.caption || idol.title} loading="lazy" />
            )}
          </div>
          <div className="poster-overlay">
            <span className="poster-top">{idol.caption}</span>
            <span className="poster-bottom">{idol.title}</span>
          </div>
        </>
      )}
    </PosterGallery>
  );
}
