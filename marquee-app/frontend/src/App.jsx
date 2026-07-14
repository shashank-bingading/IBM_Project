import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Onboarding from "./components/Onboarding";

/**
 * App
 * -----------------------------------------------------------------------
 * Root controller for MARQUEE (branded "CANON" in the UI).
 * Owns top-level session + navigation state and lays out the persistent
 * sidebar alongside the active workspace panel.
 * -----------------------------------------------------------------------
 */
export default function App() {
  // ---------------------------------------------------------------------
  // SESSION STATE
  // ---------------------------------------------------------------------
  // TEMPORARY: seeded with a mock archivist session so the UI is fully
  // navigable during local development, before real auth is wired up.
  //
  //   const [user, setUser] = useState(mockUser);
  //
  // Once POST /api/auth/login and /api/auth/signup are integrated on the
  // frontend (e.g. via a token stored in localStorage + a /me fetch on
  // mount), swap this line for:
  //
  //   const [user, setUser] = useState(null);
  //
  // and gate the app behind a real login screen instead of rendering the
  // workspace directly.
  const [user, setUser] = useState({
    email: "archivist.alpha@canon.local",
    id: "local-archivist-session",
  });

  const [activeTab, setActiveTab] = useState("library");

  // Onboarding gates the whole app until a taste profile is cached.
  // In production this would check `user.profile?.onboarded` from the
  // fetched user document instead of local component state.
  const [profile, setProfile] = useState(null);

  if (!profile) {
    return <Onboarding onComplete={setProfile} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-obsidian-deep text-cream">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />

      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Workspace header */}
        <header className="flex items-center justify-between border-b border-obsidian-border/60 px-8 py-6">
          <h1 className="tracker-heading font-display text-2xl font-900 text-cream-light">
            {activeTab} sanctum
          </h1>

          <div className="flex items-center gap-2">
            <span className="status-dot h-2.5 w-2.5 rounded-full bg-accent-cool" />
            <span className="text-xs font-semibold uppercase tracking-widest text-cream-muted">
              Live
            </span>
          </div>
        </header>

        {/* Workspace body — tab content renders here */}
        <div className="flex-1 overflow-y-auto px-8 py-8">
          <p className="text-cream-muted">
            {activeTab === "library" &&
              "Your saved movies, shows, and books will surface here."}
            {activeTab === "discover" &&
              "Search TMDB and Google Books to add new items to your library."}
            {activeTab === "quiz" &&
              "Take a taste quiz generated from your selected genres."}
          </p>
        </div>
      </main>
    </div>
  );
}
