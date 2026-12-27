export const PAGE_DESCRIPTION_SLOTS = [
  { page: "anime", slug: "ani-manga" },
  { page: "films", slug: "films" },
  { page: "films", slug: "books" },
  { page: "games", slug: "games" },
  { page: "idols", slug: "j-pop" },
  { page: "idols", slug: "k-pop" },
] as const;

export type PageDescriptionSlug = (typeof PAGE_DESCRIPTION_SLOTS)[number]["slug"];
export type PageSlot = (typeof PAGE_DESCRIPTION_SLOTS)[number]["page"];

export const FAVORITE_SECTIONS = [
  {
    section: "films",
    label: "Films",
    noun: "film",
    titleLabel: "Title",
    captionLabel: "Top label",
    captionHint: "Director • Year",
    searchable: true,
    idol: false,
  },
  {
    section: "books",
    label: "Books",
    noun: "book",
    titleLabel: "Title",
    captionLabel: "Top label",
    captionHint: "Author • Year",
    searchable: false,
    idol: false,
  },
  {
    section: "games",
    label: "Games",
    noun: "game",
    titleLabel: "Title",
    captionLabel: "Top label",
    captionHint: "Year",
    searchable: true,
    idol: false,
  },
  {
    section: "jpop",
    label: "J-pop",
    noun: "idol",
    titleLabel: "Name",
    captionLabel: "Group",
    captionHint: "Can be empty",
    searchable: false,
    idol: true,
  },
  {
    section: "kpop",
    label: "K-pop",
    noun: "idol",
    titleLabel: "Name",
    captionLabel: "Group",
    captionHint: "Can be empty",
    searchable: false,
    idol: true,
  },
] as const;

export type FavoriteSectionConfig = (typeof FAVORITE_SECTIONS)[number];
export type FavoriteSectionId = FavoriteSectionConfig["section"];
export type FavoriteSuggestion = { title: string; caption: string; image: string };

export const FAVORITES_MIN = 1;
export const FAVORITES_MAX = 10;
