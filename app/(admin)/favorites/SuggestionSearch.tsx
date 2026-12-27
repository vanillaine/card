"use client";

import { useState, useTransition } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FavoriteSectionConfig, FavoriteSuggestion } from "@/lib/content-schema";
import { suggestFavorites } from "./actions";

export function SuggestionSearch({
  config,
  onPick,
}: {
  config: FavoriteSectionConfig;
  onPick: (suggestion: FavoriteSuggestion) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FavoriteSuggestion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function search() {
    startTransition(async () => {
      setFailed(false);
      try {
        setResults(await suggestFavorites(config.section, query));
      } catch {
        setResults(null);
        setFailed(true);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 border-b border-dashed border-border pb-5">
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          search();
        }}
      >
        <Input
          value={query}
          placeholder={`Search a ${config.noun} to fill this in`}
          aria-label={`Search a ${config.noun}`}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button type="submit" variant="secondary" className="border-border px-4" disabled={pending || !query.trim()}>
          <Search />
          {pending ? "Searching…" : "Search"}
        </Button>
      </form>
      {failed && (
        <p role="alert" className="text-caption text-destructive-soft-foreground">
          The search didn&apos;t work. Try again, or fill the fields in yourself.
        </p>
      )}
      {results?.length === 0 && <p className="text-caption text-muted-foreground">Nothing found for that title.</p>}
      {results && results.length > 0 && (
        <ul className="grid grid-cols-6 gap-2 max-md:grid-cols-3">
          {results.map((result) => (
            <li key={result.image}>
              <button
                type="button"
                className="w-full rounded text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                onClick={() => {
                  onPick(result);
                  setResults(null);
                }}
              >
                <img src={result.image} alt="" className="aspect-[2/3] w-full rounded object-cover" />
                <span className="mt-1 line-clamp-2 text-caption">{result.title}</span>
                <span className="line-clamp-1 text-caption text-muted-foreground">{result.caption}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
