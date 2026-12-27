import { Input } from "@/components/ui/input";
import type { BadgeItem } from "@/lib/content";
import { CreateForm, EditForm } from "../EditForm";
import { EditorCard } from "../EditorCard";
import { createBadge, updateBadge, deleteBadge, moveBadge } from "./actions";
import { RowActions } from "./RowActions";

const ROW_CLASS = "grid grid-cols-[7.5rem_1fr] gap-2 max-md:grid-cols-[6rem_1fr]";

export function BadgesEditor({ badges, index }: { badges: BadgeItem[]; index: number }) {
  return (
    <EditorCard title="Badges" index={index} description="Shown next to age, which is worked out from your birthday.">
      {badges.map((badge, i) => (
        <div key={badge.id} className="flex items-start gap-2 max-md:flex-col">
          <EditForm action={updateBadge} name={badge.label} className={ROW_CLASS}>
            <input type="hidden" name="id" value={badge.id} />
            <Input name="label" defaultValue={badge.label} aria-label="Label" required />
            <Input name="value" defaultValue={badge.value} aria-label="Value" required />
          </EditForm>
          <RowActions
            id={badge.id}
            name={badge.label}
            moveAction={moveBadge}
            deleteAction={deleteBadge}
            canMoveUp={i > 0}
            canMoveDown={i < badges.length - 1}
            canDelete
          />
        </div>
      ))}

      <CreateForm action={createBadge} label="Add badge" success="Added the badge">
        <div className={ROW_CLASS}>
          <Input name="label" placeholder="Label" aria-label="New badge label" required />
          <Input name="value" placeholder="Value" aria-label="New badge value" required />
        </div>
      </CreateForm>
    </EditorCard>
  );
}
