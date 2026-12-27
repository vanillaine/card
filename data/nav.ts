import { BookOpen, Gamepad2, House, Star, Tv, type LucideIcon } from "lucide-react";
import type { BrandName } from "@/components/BrandIcon";

export type PageItem = { href: string; label: string; icon: LucideIcon };

export type SocialItem = {
  href: string;
  label: string;
  brand?: BrandName;
  image?: string;
  grayscale?: boolean;
};

export const pages: PageItem[] = [
  { href: "/", label: "Homepage", icon: House },
  { href: "/anime", label: "Anime & Manga", icon: Tv },
  { href: "/films", label: "Films & Books", icon: BookOpen },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/idols", label: "Idols", icon: Star },
];

export const socials: SocialItem[] = [
  { href: "https://twitter.com/vanillaine", label: "Twitter", brand: "twitter" },
  { href: "https://www.instagram.com/vanillaine_/", label: "Instagram", brand: "instagram" },
  { href: "https://www.last.fm/user/vanillaine", label: "Last.fm", brand: "lastfm" },
  { href: "https://letterboxd.com/Vanillaine/", label: "Letterboxd", brand: "letterboxd" },
  { href: "https://myanimelist.net/profile/vanillaine", label: "MyAnimeList", brand: "myanimelist" },
  {
    href: "https://mydramalist.com/profile/Jutrzenkaaa",
    label: "MyDramaList",
    image: "/assets/mydramalist bg removed.png",
    grayscale: true,
  },
  {
    href: "https://backloggd.com/u/vanillaine",
    label: "Backloggd",
    image: "/assets/backloggd bg removed.png",
    grayscale: true,
  },
  { href: "https://steamcommunity.com/id/vanillaine/", label: "Steam", brand: "steam" },
  { href: "https://psnprofiles.com/Vanillaine", label: "Playstation", brand: "playstation" },
  {
    href: "https://overwatch.blizzard.com/en-us/career/d04ca38cbf7e8dbee2e972bdd509a30e%7C19aadd5741b768317af03812fe8c8511/",
    label: "Overwatch",
    image: "https://cdn2.steamgriddb.com/icon_thumb/0cf7b480289c0c4b07b6d3bd72fef0c9.png",
    grayscale: true,
  },
];
