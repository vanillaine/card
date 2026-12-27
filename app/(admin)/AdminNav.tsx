"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, House, LogOut, Star } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { LinkLoader } from "@/components/LinkLoader";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Homepage", icon: House },
  { href: "/pages", label: "Page descriptions", icon: FileText },
  { href: "/favorites", label: "Favorites", icon: Star },
];

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className="site-sidebar sticky top-0 z-20 flex w-60 shrink-0 flex-col gap-6 border-r border-border bg-hero-bg p-4 text-foreground lg:h-dvh max-lg:w-full max-lg:flex-row max-lg:flex-wrap max-lg:items-center max-lg:gap-3 max-lg:border-r-0 max-lg:border-b max-lg:py-3">
      <div className="px-2 max-lg:flex-1 max-lg:px-0">
        <BrandMark subtitle="Admin" />
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 max-lg:order-last max-lg:basis-full max-lg:flex-row">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (pathname === "/" && href === "/dashboard");
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded px-3 py-2 max-md:px-2.5 max-md:text-label max-md:whitespace-nowrap transition-[background-color,color,translate] duration-150 ease-baton active:translate-y-px",
                active
                  ? "bg-foreground/13 font-semibold text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-[18px] max-md:hidden" strokeWidth={1.75} />
              {label}
              <LinkLoader />
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-2 border-t border-border pt-3 max-lg:border-t-0 max-lg:pt-0">
        <span className="min-w-0 flex-1 truncate text-caption text-muted-foreground max-lg:hidden">{email}</span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Sign out"
          onClick={() => authClient.signOut({ fetchOptions: { onSuccess: () => router.push("/login") } })}
        >
          <LogOut />
        </Button>
      </div>
    </aside>
  );
}
