"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useMobileMenu } from "./MobileMenuProvider";

const SWIPE_UP_THRESHOLD = 40;
const SWIPE_DOWN_THRESHOLD = 50;

export default function StatusSidebar({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { open: menuOpen } = useMobileMenu();
  const sheetRef = useRef<HTMLElement>(null);
  const handleStartY = useRef(0);
  const sheetStartY = useRef(0);

  function closeSheet() {
    setOpen(false);
    sheetRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    if (!menuOpen) return;
    setOpen(false);
    sheetRef.current?.scrollTo({ top: 0 });
  }, [menuOpen]);

  function onHandleTouchStart(e: React.TouchEvent) {
    handleStartY.current = e.touches[0].clientY;
  }

  function onHandleTouchEnd(e: React.TouchEvent) {
    const endY = e.changedTouches[0].clientY;
    if (handleStartY.current - endY > SWIPE_UP_THRESHOLD) setOpen(true);
    else if (endY - handleStartY.current > SWIPE_UP_THRESHOLD) closeSheet();
  }

  function onSheetTouchStart(e: React.TouchEvent) {
    if ((e.target as HTMLElement).closest(".bottom-sheet-handle")) return;
    sheetStartY.current = e.touches[0].clientY;
  }

  function onSheetTouchEnd(e: React.TouchEvent) {
    if ((e.target as HTMLElement).closest(".bottom-sheet-handle")) return;
    const endY = e.changedTouches[0].clientY;
    if (endY - sheetStartY.current > SWIPE_DOWN_THRESHOLD && (sheetRef.current?.scrollTop ?? 0) <= 0) {
      closeSheet();
    }
  }

  return (
    <>
      <div
        aria-hidden
        onClick={closeSheet}
        className={cn(
          "fixed inset-0 z-[999] bg-overlay transition-opacity duration-250 ease-baton mobile:hidden",
          (!open || menuOpen) && "pointer-events-none opacity-0",
        )}
      />

      <aside
        ref={sheetRef}
        onTouchStart={onSheetTouchStart}
        onTouchEnd={onSheetTouchEnd}
        className={cn(
          "scrollbar-hide flex w-80 shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-border px-4 py-5",
          "max-mobile:fixed max-mobile:inset-x-0 max-mobile:bottom-0 max-mobile:z-[1000] max-mobile:h-[60dvh] max-mobile:w-full max-mobile:rounded-t-xl max-mobile:border-t max-mobile:border-l-0 max-mobile:bg-background max-mobile:pt-0 max-mobile:shadow-popover max-mobile:transition-[translate] max-mobile:duration-400 max-mobile:ease-baton",
          menuOpen
            ? "max-mobile:translate-y-[calc(100%+30px)]"
            : open
              ? "max-mobile:translate-y-0"
              : "max-mobile:translate-y-[calc(100%-45px)]",
        )}
      >
        <button
          type="button"
          aria-label={open ? "Collapse status" : "Expand status"}
          aria-expanded={open}
          className="bottom-sheet-handle sticky top-0 z-10 -mx-4 flex h-[45px] shrink-0 touch-none items-center justify-center bg-[linear-gradient(to_bottom,var(--background)_78%,transparent)] mobile:hidden"
          onClick={() => (open ? closeSheet() : setOpen(true))}
          onTouchStart={onHandleTouchStart}
          onTouchEnd={onHandleTouchEnd}
        >
          <span
            className={cn(
              "h-[5px] rounded-full bg-border-strong transition-[width,background-color] duration-250 ease-baton",
              open ? "w-9 bg-muted-foreground" : "w-[50px]",
            )}
          />
        </button>
        {children}
      </aside>
    </>
  );
}
