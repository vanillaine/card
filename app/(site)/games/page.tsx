import PosterGrid from "@/components/PosterGrid";
import { PageSection, PageTitle } from "@/components/PageParts";
import { getFavorites, getPageDescriptions } from "@/lib/content";
import { toPoster } from "@/lib/posters";

export default async function GamesPage() {
  const [games, descriptions] = await Promise.all([getFavorites("games"), getPageDescriptions("games")]);

  return (
    <>
      <PageTitle description={descriptions.games}>Games</PageTitle>
      <PageSection title="Favorites">
        <PosterGrid items={games.map(toPoster)} />
      </PageSection>
    </>
  );
}
