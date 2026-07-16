import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Onboarding from "./components/Onboarding";
import Login from "./components/Login";
import Discover from "./components/Discover";
import LibraryView from "./components/LibraryView";
import Quiz from "./components/Quiz";
import api, { setAuthToken } from "./api";
import Recommendations from "./components/Recommendation";

/**
 * App
 * -----------------------------------------------------------------------
 * Root controller for MARQUEE (branded "CANON" in the UI).
 * Owns session, onboarding, and library state, and lays out the
 * persistent sidebar alongside the active workspace panel.
 * -----------------------------------------------------------------------
 */
export default function App() {
  // ---------------------------------------------------------------------
  // SESSION STATE
  // ---------------------------------------------------------------------
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // On first load, if a token was saved from a previous session, try to
  // resolve it against /api/auth/me instead of forcing a fresh login.
  useEffect(() => {
    const token = localStorage.getItem("marquee_token");
    if (!token) {
      setCheckingSession(false);
      return;
    }

    api
      .get("/api/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("marquee_token");
        setAuthToken(null);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const handleAuth = ({ user: authedUser }) => setUser(authedUser);

  const handleLogout = () => {
    localStorage.removeItem("marquee_token");
    setAuthToken(null);
    setUser(null);
    setProfile(null);
    setLibrary([]);
  };

  const [activeTab, setActiveTab] = useState("library");

  // Onboarding gates the workspace until a taste profile is picked. This
  // stays session-only (not persisted to the backend) to keep things simple.
  const [profile, setProfile] = useState(null);

  // Library is lifted here so Discover (adding items) and LibraryView
  // (listing/editing items) always show the same up-to-date data.
  const [library, setLibrary] = useState([]);

  if (checkingSession) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-obsidian-deep text-cream-muted">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Login onAuth={handleAuth} />;
  }

  if (!profile) {
    return <Onboarding onComplete={setProfile} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-obsidian-deep text-cream">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
      />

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
          {activeTab === "library" && (
            <LibraryView library={library} onLibraryChange={setLibrary} />
          )}
          {activeTab === "discover" && (
            <Discover onLibraryChange={setLibrary} />
          )}
          {activeTab === "recommendations" && (
            <Recommendations onLibraryChange={setLibrary} />
          )}
          {activeTab === "quiz" && (
            <Quiz selectedGenres={profile?.selectedGenres} />
          )}
        </div>
      </main>
    </div>
  );
}
