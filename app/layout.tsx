import type { Metadata, Viewport } from "next";
import { Faculty_Glyphic, Geom, Plus_Jakarta_Sans } from "next/font/google";
import { CursorPreload } from "@/components/CursorPreload";
import MediaGuard from "@/components/MediaGuard";
import { cn } from "@/lib/utils";
import "./globals.css";

const geom = Geom({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-geom",
  display: "swap",
  adjustFontFallback: false,
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-jakarta",
  display: "swap",
  preload: false,
});

const glyphic = Faculty_Glyphic({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-glyphic",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Vanillaine",
  icons: { icon: "/assets/loonaColors.svg" },
};

export const viewport: Viewport = {
  themeColor: "#11111f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("dark", geom.variable, jakarta.variable, glyphic.variable)}>
      <body>
        <CursorPreload />
        <MediaGuard />
        {children}
      </body>
    </html>
  );
}
