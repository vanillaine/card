"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

const PIXELS_PER_SECOND = 28;

export function Marquee({ text, className }: { text: string; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [overflowWidth, setOverflowWidth] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    const label = textRef.current;
    if (!box || !label) return;

    const measure = () => setOverflowWidth(label.offsetWidth > box.clientWidth ? label.offsetWidth : 0);
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(label);
    return () => observer.disconnect();
  }, [text]);

  const running = overflowWidth > 0;

  return (
    <div ref={boxRef} className={cn("marquee", className)} data-running={running ? "true" : undefined}>
      <div
        className="marquee-track"
        style={{ "--marquee-duration": `${overflowWidth / PIXELS_PER_SECOND + 3}s` } as CSSProperties}
      >
        <span ref={textRef}>{text}</span>
        {running && <span aria-hidden>{text}</span>}
      </div>
    </div>
  );
}
