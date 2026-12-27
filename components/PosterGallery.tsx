"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn, staggerStyle } from "@/lib/utils";
import { useTouchCards } from "./useTouchCards";

const HIDE_DELAY_MS = 900;

function useScrollIndicator(galleryRef: React.RefObject<HTMLDivElement | null>) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const gallery = galleryRef.current;
    const track = trackRef.current;
    const thumb = track?.firstElementChild as HTMLElement | null;
    if (!gallery || !track || !thumb) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      const { scrollLeft, scrollWidth, clientWidth } = gallery;
      const distance = scrollWidth - clientWidth;
      if (distance <= 0) return;

      const width = track.clientWidth * (clientWidth / scrollWidth);
      const progress = Math.min(1, Math.max(0, scrollLeft / distance));
      thumb.style.width = `${width}px`;
      thumb.style.transform = `translateX(${progress * (track.clientWidth - width)}px)`;
      track.dataset.visible = "true";
      clearTimeout(timer);
      timer = setTimeout(() => delete track.dataset.visible, HIDE_DELAY_MS);
    };

    gallery.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      gallery.removeEventListener("scroll", onScroll);
    };
  }, [galleryRef]);

  return trackRef;
}

export function PosterGallery<T>({
  items,
  itemKey,
  itemClassName,
  children,
}: {
  items: readonly T[];
  itemKey: (item: T, index: number) => string;
  itemClassName?: string;
  children: (item: T) => ReactNode;
}) {
  const { gridRef, touchMode, active, onCardPointerDown } = useTouchCards<HTMLDivElement>();
  const trackRef = useScrollIndicator(gridRef);

  return (
    <div className="relative">
      <div ref={gridRef} className="poster-gallery" data-touch-mode={touchMode ? "true" : undefined}>
        {items.map((item, i) => (
          <div
            key={itemKey(item, i)}
            className={cn("poster-item", itemClassName)}
            data-stagger
            style={staggerStyle(i)}
            data-touch={active === i ? "true" : undefined}
            onPointerDown={(e) => onCardPointerDown(i, e)}
          >
            {children(item)}
          </div>
        ))}
      </div>
      <div ref={trackRef} aria-hidden className="scroll-indicator">
        <div />
      </div>
    </div>
  );
}
