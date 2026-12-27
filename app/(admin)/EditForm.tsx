"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useServerAction, type ServerAction } from "./use-server-action";

type EditableControl = HTMLInputElement | HTMLTextAreaElement;

function isEditable(element: Element): element is EditableControl {
  return (element instanceof HTMLInputElement && element.type !== "hidden") || element instanceof HTMLTextAreaElement;
}

export function EditForm({
  action,
  name,
  className,
  children,
}: {
  action: ServerAction;
  name: string;
  className?: string;
  children: React.ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [dirty, setDirty] = useState(false);
  const { pending, run } = useServerAction(action);

  function checkDirty() {
    const controls = Array.from(formRef.current?.elements ?? []).filter(isEditable);
    setDirty(controls.some((control) => control.value !== control.defaultValue));
  }

  return (
    <form
      ref={formRef}
      className="min-w-0 flex-1"
      onInput={checkDirty}
      onReset={() => setDirty(false)}
      onSubmit={(event) => {
        event.preventDefault();
        run(new FormData(event.currentTarget), { success: `Saved ${name}`, onSuccess: () => setDirty(false) });
      }}
    >
      <div className={className}>{children}</div>
      {dirty && (
        <div className="unsaved-bar mt-3 flex flex-wrap items-center gap-2 rounded-md border border-border bg-hero-bg py-2.5 pr-2.5 pl-4 text-hero-fg">
          <span className="min-w-40 flex-1 text-label">Unsaved changes in {name}</span>
          <Button type="reset" variant="ghost" size="sm" disabled={pending}>
            Discard
          </Button>
          <Button type="submit" size="sm" disabled={pending} variant="gold" className="px-3">
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      )}
    </form>
  );
}

export function CreateForm({
  action,
  label,
  success,
  className,
  children,
}: {
  action: ServerAction;
  label: string;
  success: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { pending, run } = useServerAction(action);

  return (
    <form
      className={cn("mt-1 flex flex-col gap-3 border-t border-dashed border-border pt-5", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        run(new FormData(form), { success, onSuccess: () => form.reset() });
      }}
    >
      {children}
      <Button type="submit" variant="secondary" disabled={pending} className="self-start border-border px-4">
        {pending ? "Adding…" : label}
      </Button>
    </form>
  );
}
