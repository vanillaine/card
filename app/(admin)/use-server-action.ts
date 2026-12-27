"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { MediaError } from "@/lib/prepare-media";

export type ServerAction = (formData: FormData) => Promise<void>;
type Payload = FormData | (() => Promise<FormData>);

export function useServerAction(action: ServerAction) {
  const [pending, startTransition] = useTransition();

  function run(payload: Payload, { success, onSuccess }: { success?: string; onSuccess?: () => void } = {}) {
    startTransition(async () => {
      try {
        await action(typeof payload === "function" ? await payload() : payload);
        onSuccess?.();
        if (success) toast.success(success);
      } catch (error) {
        toast.error(error instanceof MediaError ? error.message : "Couldn't save the change. Try again.");
      }
    });
  }

  return { pending, run };
}
