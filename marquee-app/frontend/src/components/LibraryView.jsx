import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api from "../api";
import RatingSystem from "./RatingSystem";

/**
 * LibraryView
 * -----------------------------------------------------------------------
 * Fetches and displays the user's saved library. Ratings update via
 * RatingSystem, notes are a simple debounced-on-blur textarea, and items
 * can be removed.
 *
 * Props:
 *   - library: array           current library, lifted up to App so
 *                               Discover/LibraryView stay in sync
 *   - onLibraryChange(lib): fn
 * -----------------------------------------------------------------------
 */
export default function LibraryView({ library, onLibraryChange }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const { data } = await api.get("/api/library");
        if (!cancelled) onLibraryChange?.(data.library);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.error || "failed to load library");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateRating = async (entryId, userRating) => {
    try {
      await api.patch(`/api/library/${entryId}`, { userRating });
      onLibraryChange?.(
        library.map((item) =>
          item._id === entryId ? { ...item, userRating } : item
        )
      );
    } catch {
      // keep it simple — silently ignore, UI stays as-is on failure
    }
  };

  const updateNotes = async (entryId, reviewNotes) => {
    try {
      await api.patch(`/api/library/${entryId}`, { reviewNotes });
    } catch {
      // silently ignore
    }
  };

  const handleDelete = async (entryId) => {
    try {
      const { data } = await api.delete(`/api/library/${entryId}`);
      onLibraryChange?.(data.library);
    } catch {
      // silently ignore
    }
  };

  if (loading) {
    return <p className="text-sm text-cream-muted">Loading your library...</p>;
  }

  if (error) {
    return <p className="text-sm font-semibold text-accent-cool">{error}</p>;
  }

  if (!library || library.length === 0) {
    return (
      <p className="text-sm text-cream-muted">
        Nothing saved yet — head to Discover to add movies, shows, or books.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {library.map((item) => (
        <div
          key={item._id}
          className="flex gap-4 rounded-lg border border-obsidian-border bg-obsidian-card p-4"
        >
          <div className="h-24 w-16 shrink-0 overflow-hidden rounded bg-obsidian-deep">
            {item.coverImage ? (
              <img
                src={item.coverImage}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>

          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-cream-light">{item.title}</p>
                <p className="text-[10px] uppercase tracking-wider text-cream-muted">
                  {item.type}
                </p>
              </div>
              <button
                onClick={() => handleDelete(item._id)}
                className="shrink-0 text-cream-muted hover:text-accent-cool"
                aria-label="Remove from library"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <RatingSystem
              value={item.userRating || 0}
              size={16}
              onChange={(rating) => updateRating(item._id, rating)}
            />

            <textarea
              defaultValue={item.reviewNotes || ""}
              onBlur={(e) => updateNotes(item._id, e.target.value)}
              placeholder="Your notes..."
              rows={2}
              className="w-full resize-none rounded-md border border-obsidian-border bg-obsidian-deep px-2 py-1.5 text-xs text-cream placeholder:text-cream-muted focus:border-accent-cool focus:outline-none"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
