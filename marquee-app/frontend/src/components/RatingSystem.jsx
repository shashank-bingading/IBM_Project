import { useState } from "react";
import { Star } from "lucide-react";

/**
 * RatingSystem
 * -----------------------------------------------------------------------
 * Modular 5-star evaluation control. Tracks click (committed rating) and
 * hover (preview rating) independently so the star row previews on hover
 * without mutating the stored value until clicked.
 *
 * Props:
 *   - value: number         current committed rating (1–5, 0 = unrated)
 *   - onChange(next): fn    called with the new rating when a star is clicked
 *   - size: number          icon size in px (default 22)
 *   - readOnly: boolean     disables interaction, useful for list displays
 * -----------------------------------------------------------------------
 */
export default function RatingSystem({ value = 0, onChange, size = 22, readOnly = false }) {
  const [hovered, setHovered] = useState(0);

  const displayValue = hovered || value;

  const handleClick = (star) => {
    if (readOnly) return;
    // Clicking the currently-set star again clears the rating.
    onChange?.(star === value ? 0 : star);
  };

  return (
    <div
      className="flex items-center gap-1"
      onMouseLeave={() => setHovered(0)}
      role="radiogroup"
      aria-label="Star rating"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= displayValue;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            aria-checked={star === value}
            role="radio"
            onMouseEnter={() => !readOnly && setHovered(star)}
            onClick={() => handleClick(star)}
            className={`transition-transform ${
              readOnly ? "cursor-default" : "cursor-pointer hover:scale-110"
            }`}
          >
            <Star
              size={size}
              strokeWidth={1.75}
              className={isFilled ? "text-accent-cool" : "text-obsidian-border"}
              fill={isFilled ? "currentColor" : "transparent"}
            />
          </button>
        );
      })}
    </div>
  );
}
