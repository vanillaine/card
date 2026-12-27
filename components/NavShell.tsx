"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { pages, socials, type SocialItem } from "@/data/nav";
import { cn, staggerStyle } from "@/lib/utils";
import { BrandIcon } from "./BrandIcon";
import { BrandMark } from "./BrandMark";
import { LinkLoader } from "./LinkLoader";
import { useMobileMenu } from "./MobileMenuProvider";

const ITEM_CLASS =
  "flex items-center gap-3 rounded px-3 py-2 transition-[background-color,color,translate] duration-150 ease-baton active:translate-y-px";
const IDLE_CLASS = "text-muted-foreground hover:bg-muted hover:text-foreground";
const GROUP_LABEL_CLASS = "px-3 pb-1.5 text-micro uppercase text-muted-foreground";

function SocialIcon({ item }: { item: SocialItem }) {
  if (item.brand) return <BrandIcon name={item.brand} className="size-[18px] shrink-0" />;
  return (
    <img
      src={item.image}
      alt=""
      className={cn("size-[18px] shrink-0 object-contain opacity-70", item.grayscale && "grayscale")}
    />
  );
}

export default function NavShell({ lodestoneUrl }: { lodestoneUrl?: string }) {
  const pathname = usePathname();
  const { open, setOpen } = useMobileMenu();

  const allSocials: SocialItem[] = lodestoneUrl
    ? [...socials, { href: lodestoneUrl, label: "Lodestone", image: "/assets/ffxiv.png" }]
    : socials;
  const ToggleIcon = open ? X : Menu;

  return (
    <>
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 z-[998] bg-overlay transition-opacity duration-250 ease-baton mobile:hidden",
          !open && "pointer-events-none opacity-0",
        )}
      />

      <header className="fixed inset-x-0 top-0 z-[1000] flex h-[60px] items-center gap-3 border-b border-border bg-surface px-4 mobile:hidden">
        <button
          type="button"
          className="-ml-1.5 flex size-10 items-center justify-center rounded"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <ToggleIcon key={open ? "close" : "open"} className="icon-swap size-[22px]" strokeWidth={2} />
        </button>
        <BrandMark logo={false} />
      </header>

      <nav
        className={cn(
          "site-sidebar flex w-60 shrink-0 flex-col gap-6 overflow-y-auto border-r border-border bg-hero-bg p-4 text-foreground",
          "max-mobile:fixed max-mobile:top-[60px] max-mobile:bottom-0 max-mobile:left-0 max-mobile:z-[999] max-mobile:shadow-lg max-mobile:transition-[translate,visibility] max-mobile:duration-300 max-mobile:ease-baton",
          !open && "max-mobile:invisible max-mobile:-translate-x-full",
        )}
      >
        <div className="px-2 max-mobile:hidden">
          <BrandMark />
        </div>

        <div>
          <div className={GROUP_LABEL_CLASS}>Pages</div>
          <div className="flex flex-col gap-0.5">
            {pages.map(({ href, label, icon: Icon }, i) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  data-stagger
                  style={staggerStyle(i / 2)}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(ITEM_CLASS, active ? "bg-foreground/13 font-semibold text-foreground" : IDLE_CLASS)}
                >
                  <Icon className="size-[18px]" strokeWidth={1.75} />
                  {label}
                  <LinkLoader />
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <div className={GROUP_LABEL_CLASS}>Socials</div>
          <div className="flex flex-col gap-0.5">
            {allSocials.map((social, i) => (
              <a
                key={social.href}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                data-stagger
                style={staggerStyle((pages.length + i) / 2)}
                className={cn(ITEM_CLASS, IDLE_CLASS)}
              >
                <SocialIcon item={social} />
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
}
