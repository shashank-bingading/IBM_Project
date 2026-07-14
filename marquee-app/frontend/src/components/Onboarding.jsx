import { useState } from "react";
import {
  Film,
  BookOpen,
  Layers,
  Brain,
  Eye,
  Rocket,
  Wand2,
  Cpu,
  GraduationCap,
  Skull,
  Sword,
  Building2,
  FlaskConical,
  Leaf,
  Cog,
  Castle,
  Waves,
  ArrowRight,
} from "lucide-react";

/**
 * Onboarding
 * -----------------------------------------------------------------------
 * Full-screen 2-step setup workflow shown whenever no cached user profile
 * exists. Step 1 picks a media focus, step 2 builds a taste profile from
 * a minimum of 3 genres.
 *
 * Props:
 *   - onComplete(profile): fn   called with the finished profile object
 * -----------------------------------------------------------------------
 */
const MEDIA_CHOICES = [
  { key: "screen", label: "Movies & Shows", icon: Film },
  { key: "page", label: "Books & Literature", icon: BookOpen },
  { key: "both", label: "Both Mediums", icon: Layers },
];

const GENRES = [
  { key: "psych-thriller", label: "Psych Thriller", icon: Brain },
  { key: "neo-noir", label: "Neo-Noir", icon: Eye },
  { key: "hard-scifi", label: "Hard Sci-Fi", icon: Rocket },
  { key: "magic-realism", label: "Magic Realism", icon: Wand2 },
  { key: "cyberpunk", label: "Cyberpunk", icon: Cpu },
  { key: "dark-academia", label: "Dark Academia", icon: GraduationCap },
  { key: "cosmic-horror", label: "Cosmic Horror", icon: Skull },
  { key: "high-fantasy", label: "High Fantasy", icon: Sword },
  { key: "dystopian", label: "Dystopian", icon: Building2 },
  { key: "biopunk", label: "Biopunk", icon: FlaskConical },
  { key: "solarpunk", label: "Solarpunk", icon: Leaf },
  { key: "steampunk", label: "Steampunk", icon: Cog },
  { key: "gothic", label: "Gothic", icon: Castle },
  { key: "surrealism", label: "Surrealism", icon: Waves },
];

const MIN_GENRES = 3;

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const [mediaFocus, setMediaFocus] = useState(null);
  const [selectedGenres, setSelectedGenres] = useState([]);

  const toggleGenre = (key) => {
    setSelectedGenres((prev) =>
      prev.includes(key) ? prev.filter((g) => g !== key) : [...prev, key]
    );
  };

  const canFinish = selectedGenres.length >= MIN_GENRES;

  const handleFinish = () => {
    if (!canFinish) return;
    onComplete({ mediaFocus, selectedGenres });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-deep px-6">
      <div className="w-full max-w-2xl">
        {/* Step indicator */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {[1, 2].map((s) => (
            <span
              key={s}
              className={`h-1.5 rounded-full transition-all ${
                s === step ? "w-8 bg-accent-cool" : "w-4 bg-obsidian-border"
              }`}
            />
          ))}
        </div>

        {/* -------------------------------------------------------------
            STEP 1 — Media choice
           ------------------------------------------------------------- */}
        {step === 1 && (
          <div>
            <h1 className="font-display mb-2 text-center text-3xl font-900 text-cream-light">
              What do you archive?
            </h1>
            <p className="mb-8 text-center text-sm text-cream-muted">
              Choose the mediums you want MARQUEE to track for you.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {MEDIA_CHOICES.map(({ key, label, icon: Icon }) => {
                const isActive = mediaFocus === key;
                return (
                  <button
                    key={key}
                    onClick={() => setMediaFocus(key)}
                    className={`flex flex-col items-center gap-3 rounded-xl border bg-obsidian-card px-4 py-8 transition-all hover:border-accent-cool/50 ${
                      isActive
                        ? "border-accent-cool shadow-[0_0_0_1px_rgba(255,0,127,0.4)]"
                        : "border-obsidian-border"
                    }`}
                  >
                    <Icon
                      className={`h-8 w-8 ${isActive ? "text-accent-cool" : "text-cream-muted"}`}
                      strokeWidth={1.75}
                    />
                    <span className="text-sm font-semibold text-cream">{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              disabled={!mediaFocus}
              onClick={() => setStep(2)}
              className={`mt-10 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold uppercase tracking-widest transition-colors ${
                mediaFocus
                  ? "bg-accent-cool text-cream-light hover:bg-accent-cool/90"
                  : "cursor-not-allowed bg-obsidian-card text-cream-muted"
              }`}
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* -------------------------------------------------------------
            STEP 2 — Taste profile (genre grid)
           ------------------------------------------------------------- */}
        {step === 2 && (
          <div>
            <h1 className="font-display mb-2 text-center text-3xl font-900 text-cream-light">
              Build your taste profile
            </h1>
            <p className="mb-8 text-center text-sm text-cream-muted">
              Pick at least {MIN_GENRES} genres —{" "}
              <span className="font-semibold text-cream">
                {selectedGenres.length}/{MIN_GENRES}
              </span>{" "}
              selected.
            </p>

            <div className="grid max-h-96 grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
              {GENRES.map(({ key, label, icon: Icon }) => {
                const isActive = selectedGenres.includes(key);
                return (
                  <button
                    key={key}
                    onClick={() => toggleGenre(key)}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-3 text-left transition-all hover:border-accent-cool/50 ${
                      isActive
                        ? "border-accent-cool bg-accent-cool-muted"
                        : "border-obsidian-border bg-obsidian-card"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-accent-cool" : "text-cream-muted"
                      }`}
                      strokeWidth={2}
                    />
                    <span className="text-xs font-semibold text-cream">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="rounded-lg border border-obsidian-border px-4 py-3 text-sm font-bold uppercase tracking-widest text-cream-muted hover:text-cream"
              >
                Back
              </button>
              <button
                disabled={!canFinish}
                onClick={handleFinish}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold uppercase tracking-widest transition-colors ${
                  canFinish
                    ? "bg-accent-cool text-cream-light hover:bg-accent-cool/90"
                    : "cursor-not-allowed bg-obsidian-card text-cream-muted"
                }`}
              >
                Enter MARQUEE
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
