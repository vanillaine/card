import PosterGrid from "@/components/PosterGrid";
import { PageSection, PageTitle } from "@/components/PageParts";
import { fetchFavorites, type FavoritePoster } from "@/lib/favorites";
import { animeFallback, mangaFallback } from "@/data/curated";
import { getPageDescriptions } from "@/lib/content";

const toItem = (p: FavoritePoster) => ({ title: p.title, topLabel: `${p.type} • ${p.year}`, image: p.image });

export default async function AnimePage() {
  const [favorites, descriptions] = await Promise.all([fetchFavorites(), getPageDescriptions("anime")]);

  const anime = (favorites && favorites.anime.length > 0 ? favorites.anime : animeFallback).map(toItem);
  const manga = (favorites && favorites.manga.length > 0 ? favorites.manga : mangaFallback).map(toItem);

  return (
    <>
      <PageTitle description={descriptions["ani-manga"]}>Anime & Manga</PageTitle>
      <PageSection title="Anime">
        <PosterGrid items={anime} />
      </PageSection>
      <PageSection title="Manga" index={2}>
        <PosterGrid items={manga} />
      </PageSection>
    </>
  );
}
