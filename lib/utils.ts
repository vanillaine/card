import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

const CUSTOM_FONT_SIZES = [
  "display",
  "h1",
  "h2",
  "h3",
  "title",
  "body-lg",
  "body",
  "label",
  "caption",
  "micro",
]

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: CUSTOM_FONT_SIZES }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function staggerStyle(index: number): React.CSSProperties {
  return { "--stagger-index": index } as React.CSSProperties;
}
