import { useState } from "react";
import { Search, Plus, Check } from "lucide-react";
import api from "../api";

/**
 * Discover
 * -----------------------------------------------------------------------
 * Search TMDB (movies/shows) or Google Books, and add results straight
 * to the user's library.
 *
 * Props:
 *   - onLibraryChange(library): fn   called with the fresh library array
 *                                     after a successful add
 * -----------------------------------------------------------------------
 */
export default function Discover({ onLibraryChange }) {
  const [type, setType] = useState("movie");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [addedIds, setAddedIds] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/api/media/search", {
        params: { query, type },
      });
      setResults(data.results || []);
    } catch (err) {
      setError(err.response?.data?.error || "search failed, try again");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (item) => {
    try {
      const { data } = await api.post("/api/library", {
        itemId: item.itemId,
        title: item.title,
        type: item.type,
        coverImage: item.coverImage,
      });
      setAddedIds((prev) => new Set(prev).add(item.itemId));
      onLibraryChange?.(data.library);
    } catch (err) {
      // 409 just means it's already saved — treat as success visually.
      if (err.response?.status === 409) {
        setAddedIds((prev) => new Set(prev).add(item.itemId));
      }
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex rounded-lg border border-obsidian-border bg-obsidian-card p-1">
          {["movie", "book"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                type === t
                  ? "bg-accent-cool text-cream-light"
                  : "text-cream-muted hover:text-cream"
              }`}
            >
              {t === "movie" ? "Movies & Shows" : "Books"}
            </button>
          ))}
        </div>

        <div className="flex flex-1 items-center gap-2 rounded-lg border border-obsidian-border bg-obsidian-card px-3">
          <Search className="h-4 w-4 shrink-0 text-cream-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${type === "movie" ? "movies & shows" : "books"}...`}
            className="w-full bg-transparent py-2.5 text-sm text-cream placeholder:text-cream-muted focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-accent-cool px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-cream-light hover:bg-accent-cool/90 disabled:opacity-60"
        >
          {loading ? "..." : "Search"}
        </button>
      </form>

      {error && <p className="text-sm font-semibold text-accent-cool">{error}</p>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {results.map((item) => {
          const isAdded = addedIds.has(item.itemId);
          return (
            <div
              key={item.itemId}
              className="flex flex-col overflow-hidden rounded-lg border border-obsidian-border bg-obsidian-card"
            >
              <div className="aspect-[2/3] w-full bg-obsidian-deep">
                {item.coverImage ? (
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-cream-muted">
                    No cover
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-2 p-3">
                <p className="line-clamp-2 text-xs font-semibold text-cream">
                  {item.title}
                </p>

                <button
                  onClick={() => handleAdd(item)}
                  disabled={isAdded}
                  className={`mt-auto flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    isAdded
                      ? "cursor-default bg-accent-cool-muted text-accent-cool"
                      : "bg-obsidian-deep text-cream-muted hover:text-cream"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Saved
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> Add to library
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
