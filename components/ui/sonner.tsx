"use client";

import { CheckCircle2, OctagonX } from "lucide-react";
import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      duration={5000}
      closeButton
      icons={{
        success: <CheckCircle2 className="size-4" strokeWidth={2} />,
        error: <OctagonX className="size-4" strokeWidth={2} />,
      }}
      toastOptions={{ unstyled: true }}
    />
  );
}
