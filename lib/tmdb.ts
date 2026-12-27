import type { FavoriteSuggestion } from "@/lib/content-schema";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

type TmdbSearchResult = { id: number; title: string; poster_path: string | null; release_date?: string };
type TmdbCredits = { crew: { job: string; name: string }[] };

async function getDirector(movieId: number, apiKey: string): Promise<string> {
  try {
    const res = await fetch(`${TMDB_BASE}/movie/${movieId}/credits?api_key=${apiKey}`, { cache: "no-store" });
    if (!res.ok) return "";
    const credits: TmdbCredits = await res.json();
    return credits.crew.find((c) => c.job === "Director")?.name ?? "";
  } catch {
    return "";
  }
}

export async function searchFilms(query: string, limit: number): Promise<FavoriteSuggestion[]> {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) throw new Error("TMDB_API_KEY is not set");

  const params = new URLSearchParams({ api_key: apiKey, query });
  const res = await fetch(`${TMDB_BASE}/search/movie?${params}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`TMDB responded ${res.status}`);

  const { results = [] }: { results?: TmdbSearchResult[] } = await res.json();
  return Promise.all(
    results
      .filter((movie) => movie.poster_path)
      .slice(0, limit)
      .map(async (movie) => ({
        title: movie.title,
        caption: [await getDirector(movie.id, apiKey), movie.release_date?.slice(0, 4)].filter(Boolean).join(" • "),
        image: `${TMDB_IMAGE_BASE}${movie.poster_path}`,
      })),
  );
}
