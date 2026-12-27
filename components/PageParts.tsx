import type { ReactNode } from "react";
import { staggerStyle } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { RichText } from "./RichText";

export function PageTitle({ children, description }: { children: ReactNode; description?: string }) {
  return (
    <header data-stagger>
      <h1 className="text-h1">{children}</h1>
      {description && <Description text={description} />}
    </header>
  );
}

export function Description({ text }: { text: string }) {
  return (
    <p className="mt-2 text-body-lg text-foreground-2">
      <RichText text={text} />
    </p>
  );
}

export function PageSection({
  title,
  description,
  index = 1,
  children,
}: {
  title: string;
  description?: string;
  index?: number;
  children?: ReactNode;
}) {
  return (
    <Reveal>
      <section data-stagger style={staggerStyle(index)}>
        <h2 className="text-h2 first-letter:uppercase">{title}</h2>
        {description && <Description text={description} />}
        {children}
      </section>
    </Reveal>
  );
}
