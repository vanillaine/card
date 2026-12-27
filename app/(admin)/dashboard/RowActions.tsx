"use client";

import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useServerAction, type ServerAction } from "../use-server-action";

export function RowActions({
  id,
  name,
  hidden,
  moveAction,
  deleteAction,
  canMoveUp,
  canMoveDown,
  canDelete,
  horizontal = false,
}: {
  id: string;
  name: string;
  hidden?: Record<string, string>;
  moveAction: ServerAction;
  deleteAction: ServerAction;
  canMoveUp: boolean;
  canMoveDown: boolean;
  canDelete: boolean;
  horizontal?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const move = useServerAction(moveAction);
  const remove = useServerAction(deleteAction);
  const Back = horizontal ? ArrowLeft : ArrowUp;
  const Forward = horizontal ? ArrowRight : ArrowDown;
  const pending = move.pending || remove.pending;

  function payload(extra?: Record<string, string>) {
    const formData = new FormData();
    for (const [key, value] of Object.entries({ id, ...hidden, ...extra })) formData.set(key, value);
    return formData;
  }

  return (
    <div className="flex shrink-0 gap-0.5">
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Move ${name} ${horizontal ? "left" : "up"}`}
        disabled={!canMoveUp || pending}
        onClick={() => move.run(payload({ direction: "up" }))}
      >
        <Back />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Move ${name} ${horizontal ? "right" : "down"}`}
        disabled={!canMoveDown || pending}
        onClick={() => move.run(payload({ direction: "down" }))}
      >
        <Forward />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${name}`}
        className="hover:bg-destructive-soft hover:text-destructive-soft-foreground dark:hover:bg-destructive-soft"
        disabled={!canDelete || pending}
        onClick={() => setConfirming(true)}
      >
        <Trash2 />
      </Button>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
            <AlertDialogDescription>
              It disappears from the public site right away and can&apos;t be brought back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="px-4">Keep it</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="px-4"
              disabled={remove.pending}
              onClick={() =>
                remove.run(payload(), { success: `Deleted ${name}`, onSuccess: () => setConfirming(false) })
              }
            >
              {remove.pending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
