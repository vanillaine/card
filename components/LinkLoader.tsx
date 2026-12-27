"use client";

import { useState } from "react";
import { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";

function visibleMainArea() {
  const rect = document.querySelector("main")?.getBoundingClientRect();
  if (!rect) return { inset: 0 };
  const top = Math.max(0, rect.top);
  return { top, left: rect.left, width: rect.width, height: Math.min(window.innerHeight, rect.bottom) - top };
}

function PageLoader() {
  const [area] = useState(visibleMainArea);

  return createPortal(
    <div role="status" className="page-loader fixed z-10 flex items-center justify-center bg-background" style={area}>
      <img
        src="/assets/loonaColors.svg"
        alt=""
        className="size-16 animate-[spin_1.8s_linear_infinite] motion-reduce:animate-none"
      />
      <span className="sr-only">Loading</span>
    </div>,
    document.body,
  );
}

export function LinkLoader() {
  return useLinkStatus().pending ? <PageLoader /> : null;
}
