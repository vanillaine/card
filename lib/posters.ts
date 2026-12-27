import type { FavoriteItem } from "@/lib/content";

export const toPoster = (item: FavoriteItem) => ({ title: item.title, topLabel: item.caption, image: item.image });
