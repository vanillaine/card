import { Textarea } from "@/components/ui/textarea";
import type { PointerType } from "@/generated/prisma/client";
import type { PointerItem } from "@/lib/content";
import { CreateForm, EditForm } from "../EditForm";
import { EditorCard } from "../EditorCard";
import { createPointer, updatePointer, deletePointer, movePointer } from "./actions";
import { RowActions } from "./RowActions";

export function PointersEditor({
  type,
  title,
  items,
  index,
}: {
  type: PointerType;
  title: string;
  items: PointerItem[];
  index: number;
}) {
  return (
    <EditorCard title={title} index={index} description="At least one point always has to stay.">
      {items.map((item, i) => {
        const name = `${type} point ${i + 1}`;
        return (
          <div key={item.id} className="flex items-start gap-2 max-md:flex-col">
            <EditForm action={updatePointer} name={name}>
              <input type="hidden" name="id" value={item.id} />
              <Textarea name="body" defaultValue={item.body} aria-label={name} className="min-h-10" required />
            </EditForm>
            <RowActions
              id={item.id}
              name={name}
              hidden={{ type }}
              moveAction={movePointer}
              deleteAction={deletePointer}
              canMoveUp={i > 0}
              canMoveDown={i < items.length - 1}
              canDelete={items.length > 1}
            />
          </div>
        );
      })}

      <CreateForm action={createPointer} label="Add point" success="Added the point">
        <input type="hidden" name="type" value={type} />
        <Textarea name="body" placeholder="New point" aria-label={`New ${type} point`} className="min-h-10" required />
      </CreateForm>
    </EditorCard>
  );
}
