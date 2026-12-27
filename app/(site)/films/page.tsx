import PosterGrid from "@/components/PosterGrid";
import { PageSection, PageTitle } from "@/components/PageParts";
import { getFavorites, getPageDescriptions } from "@/lib/content";
import { toPoster } from "@/lib/posters";

export default async function FilmsPage() {
  const [films, books, descriptions] = await Promise.all([
    getFavorites("films"),
    getFavorites("books"),
    getPageDescriptions("films"),
  ]);

  return (
    <>
      <PageTitle>Films & Books</PageTitle>
      <PageSection title="Films" description={descriptions.films}>
        <PosterGrid items={films.map(toPoster)} />
      </PageSection>
      <PageSection title="Books" description={descriptions.books} index={2}>
        <PosterGrid items={books.map(toPoster)} />
      </PageSection>
      <a
        href="https://www.themoviedb.org"
        target="_blank"
        rel="noreferrer"
        className="flex w-fit items-center gap-4 text-caption text-muted-foreground transition-colors hover:text-foreground max-md:flex-col max-md:items-start"
      >
        <img src="/assets/tmdb-logo.svg" alt="TMDB" className="h-3.5 w-auto shrink-0" />
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </a>
    </>
  );
}
