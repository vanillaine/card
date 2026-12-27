import type { ReactNode } from "react";

export function Accent({ italic = false, children }: { italic?: boolean; children: ReactNode }) {
  return <span className={`font-semibold text-primary${italic ? " italic" : ""}`}>{children}</span>;
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="font-semibold text-primary underline decoration-primary/40 underline-offset-[3px] transition-[text-decoration-color] duration-150 hover:decoration-primary" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}
