// frontend/src/components/Recommendations.jsx
import React, { useState, useEffect } from "react";
import api from "../api";
import { Sparkles, Plus } from "lucide-react";

export default function Recommendations({ onLibraryChange }) {
  const [recommendations, setRecommendations] = useState({ movies: [], books: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        setLoading(true);
        const response = await api.get("/api/media/recommendations");
        setRecommendations(response.data);
      } catch (err) {
        console.error("Failed to fetch recommendations:", err);
        setError("Could not load recommendation engine. Please check back shortly.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecs();
  }, []);

  const handleAddToLibrary = async (item) => {
    setSavingId(item.itemId);
    try {
      const response = await api.post("/api/library", {
        itemId: item.itemId,
        title: item.title,
        type: item.type,
        coverImage: item.coverImage,
      });

      // Lift status up to App.jsx to keep library sync instant
      if (onLibraryChange && response.data.library) {
        onLibraryChange(response.data.library);
      }

      // Smoothly remove item from UI list once saved
      setRecommendations((prev) => ({
        movies: prev.movies.filter((m) => m.itemId !== item.itemId),
        books: prev.books.filter((b) => b.itemId !== item.itemId),
      }));
    } catch (err) {
      console.error("Error saving item:", err);
      alert(err.response?.data?.error || "Unable to add item to library.");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-3 p-8">
        <Sparkles className="h-8 w-8 animate-pulse text-accent-cool" />
        <p className="animate-pulse text-sm font-medium text-cream-muted">
          Analyzing library and compiling recommendations...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full min-h-[400px] items-center justify-center p-8">
        <p className="text-sm text-rose-400">{error}</p>
      </div>
    );
  }

  const hasMovies = recommendations.movies && recommendations.movies.length > 0;
  const hasBooks = recommendations.books && recommendations.books.length > 0;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="text-sm text-cream-muted">
          Specially tailored selections generated based on high-rated library items.
        </p>
      </div>

      {!hasMovies && !hasBooks && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-obsidian-border/40 bg-obsidian-card/40 py-16 text-center">
          <p className="text-sm text-cream-muted">
            Your library is currently empty or has no ratings.
          </p>
          <p className="mt-1 text-xs text-cream-muted/50">
            Add items to your library or rate them 4+ stars to initialize curated recommendations!
          </p>
        </div>
      )}

      {/* --- MOVIE RECOMMENDATIONS --- */}
      {hasMovies && (
        <div>
          <h2 className="mb-4 border-b border-obsidian-border/50 pb-2 text-lg font-semibold text-cream">
            Recommended Movies
          </h2>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {recommendations.movies.map((movie) => (
              <div
                key={movie.itemId}
                className="group relative flex flex-col rounded-lg border border-obsidian-border bg-obsidian-card p-2.5 transition-all hover:scale-[1.02] hover:border-accent-cool/40"
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-obsidian-deep">
                  <img
                    src={movie.coverImage || "https://via.placeholder.com/342x513?text=No+Poster"}
                    alt={movie.title}
                    className="h-full w-full object-cover"
                  />
                  {/* Action Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-obsidian-deep/80 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <button
                      onClick={() => handleAddToLibrary(movie)}
                      disabled={savingId === movie.itemId}
                      className="flex items-center gap-1.5 rounded-full bg-accent-cool px-3 py-1.5 text-xs font-bold text-obsidian-deep hover:scale-105 disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} /> Save
                    </button>
                  </div>
                </div>
                <h3 className="mt-2.5 truncate px-1 text-xs font-semibold text-cream-light" title={movie.title}>
                  {movie.title}
                </h3>
                {movie.aiReason && (
                  <p className="mt-1.5 line-clamp-2 px-1 text-[10px] italic leading-normal text-accent-cool/80">
                    "{movie.aiReason}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- BOOK RECOMMENDATIONS --- */}
      {hasBooks && (
        <div>
          <h2 className="mb-4 border-b border-obsidian-border/50 pb-2 text-lg font-semibold text-cream">
            Recommended Books
          </h2>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {recommendations.books.map((book) => (
              <div
                key={book.itemId}
                className="group relative flex flex-col rounded-lg border border-obsidian-border bg-obsidian-card p-2.5 transition-all hover:scale-[1.02] hover:border-accent-cool/40"
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-obsidian-deep">
                  <img
                    src={book.coverImage || "https://via.placeholder.com/342x513?text=No+Cover"}
                    alt={book.title}
                    className="h-full w-full object-cover"
                  />
                  {/* Action Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-obsidian-deep/80 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <button
                      onClick={() => handleAddToLibrary(book)}
                      disabled={savingId === book.itemId}
                      className="flex items-center gap-1.5 rounded-full bg-accent-cool px-3 py-1.5 text-xs font-bold text-obsidian-deep hover:scale-105 disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} /> Save
                    </button>
                  </div>
                </div>
                <h3 className="mt-2.5 truncate px-1 text-xs font-semibold text-cream-light" title={book.title}>
                  {book.title}
                </h3>
                {book.aiReason && (
                  <p className="mt-1.5 line-clamp-2 px-1 text-[10px] italic leading-normal text-accent-cool/80">
                    "{book.aiReason}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}