import type { FavoriteSuggestion } from "@/lib/content-schema";

const TWITCH_TOKEN_URL = "https://id.twitch.tv/oauth2/token";
const IGDB_GAMES_URL = "https://api.igdb.com/v4/games";
const IGDB_COVER_BASE = "https://images.igdb.com/igdb/image/upload/t_cover_big_2x";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getIgdbToken(): Promise<string | null> {
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }

  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "client_credentials",
  });

  const res = await fetch(`${TWITCH_TOKEN_URL}?${params}`, { method: "POST" });
  if (!res.ok) return null;

  const json = await res.json();
  cachedToken = {
    value: json.access_token,
    expiresAt: Date.now() + (json.expires_in - 60) * 1000,
  };
  return cachedToken.value;
}

type IgdbGame = { name: string; first_release_date?: number; cover: { image_id: string } };

export async function searchGames(query: string, limit: number): Promise<FavoriteSuggestion[]> {
  const token = await getIgdbToken();
  const clientId = process.env.IGDB_CLIENT_ID;
  if (!token || !clientId) throw new Error("IGDB credentials are missing or were rejected");

  const term = query.replace(/["\\;]/g, " ");
  const res = await fetch(IGDB_GAMES_URL, {
    method: "POST",
    headers: { "Client-ID": clientId, Authorization: `Bearer ${token}` },
    body: `search "${term}"; where version_parent = null & cover != null; fields name,first_release_date,cover.image_id; limit ${limit};`,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`IGDB responded ${res.status}`);

  const games: IgdbGame[] = await res.json();
  return games.map((game) => ({
    title: game.name,
    caption: game.first_release_date ? String(new Date(game.first_release_date * 1000).getUTCFullYear()) : "",
    image: `${IGDB_COVER_BASE}/${game.cover.image_id}.jpg`,
  }));
}
