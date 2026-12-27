import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SectionItem } from "@/lib/content";
import { CreateForm, EditForm } from "../EditForm";
import { EditorCard, MarkdownHint } from "../EditorCard";
import { createSection, updateSection, deleteSection, moveSection } from "./actions";
import { RowActions } from "./RowActions";

export function SectionsEditor({ sections, index }: { sections: SectionItem[]; index: number }) {
  return (
    <EditorCard title="Sections" index={index} description={<MarkdownHint />}>
      {sections.map((section, i) => (
        <div key={section.id} className="flex items-start gap-2 max-md:flex-col">
          <EditForm action={updateSection} name={section.label} className="flex flex-col gap-2">
            <input type="hidden" name="id" value={section.id} />
            <Input
              name="label"
              defaultValue={section.label}
              aria-label="Section title"
              className="max-w-64 font-semibold"
              required
            />
            <Textarea name="body" defaultValue={section.body} aria-label={`${section.label} content`} required />
            {section.required && (
              <p className="text-caption text-muted-foreground">This one always stays, so it can&apos;t be deleted.</p>
            )}
          </EditForm>
          <RowActions
            id={section.id}
            name={section.label}
            moveAction={moveSection}
            deleteAction={deleteSection}
            canMoveUp={i > 0}
            canMoveDown={i < sections.length - 1}
            canDelete={!section.required}
          />
        </div>
      ))}

      <CreateForm action={createSection} label="Add section" success="Added the section">
        <Input name="label" placeholder="Title" aria-label="New section title" className="max-w-64" required />
        <Textarea name="body" placeholder="Content" aria-label="New section content" required />
      </CreateForm>
    </EditorCard>
  );
}
