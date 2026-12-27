import { staggerStyle } from "@/lib/utils";

export function AdminPage({
  title,
  description,
  children,
}: {
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header data-stagger>
        <h1 className="text-h1">{title}</h1>
        <p className="mt-1 text-foreground-2">{description}</p>
      </header>
      {children}
    </div>
  );
}

export function EditorCard({
  title,
  description,
  index,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  index: number;
  children: React.ReactNode;
}) {
  return (
    <section
      data-stagger
      style={staggerStyle(index)}
      className="flex flex-col gap-5 rounded-md border border-border bg-surface p-6 max-md:p-4"
    >
      <div>
        <h2 className="text-h3">{title}</h2>
        {description && <p className="mt-1 text-caption text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function MarkdownHint() {
  return (
    <>
      Supports <code>**bold**</code>, <code>_italic_</code>, <code>***bold italic***</code>, and{" "}
      <code>[text](url)</code>.
    </>
  );
}
