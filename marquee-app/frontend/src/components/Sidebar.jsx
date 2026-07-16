import { Library, Compass, Sparkles, UserCircle2, Film, LogOut,Gamepad2 } from "lucide-react";

/**
 * Sidebar
 * -----------------------------------------------------------------------
 * Left-hand persistent navigation for the CANON workspace.
 *
 * Props:
 *   - activeTab: string   currently selected tab key
 *   - setActiveTab: fn    updates the active tab in the parent controller
 *   - user: object        current session user (used for footer identity)
 *   - onLogout: fn        optional — shows a logout button in the footer
 * -----------------------------------------------------------------------
 */
const NAV_ITEMS = [
  { key: "library", label: "Library", icon: Library },
  { key: "discover", label: "Discover", icon: Compass },
  { key: "recommendations", label: "Recommendations", icon: Sparkles },
  { key: "quiz", label: "Taste Quiz", icon: Gamepad2 },
];

export default function Sidebar({ activeTab, setActiveTab, user, onLogout }) {
  return (
    <aside className="flex h-full w-64 flex-col justify-between border-r border-obsidian-border/60 bg-obsidian-card px-4 py-6">
      <div>
        {/* Brand mark */}
        <div className="mb-10 flex items-center gap-2 px-2">
          <Film className="h-6 w-6 text-accent-cool" strokeWidth={2.5} />
          <span className="font-display text-xl font-900 tracking-tight text-cream-light">
            MARQUEE
          </span>
        </div>

        {/* Nav items */}
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-accent-cool-muted text-cream-light"
                    : "text-cream-muted hover:bg-obsidian-deep hover:text-cream"
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 ${
                    isActive ? "text-accent-cool" : "text-cream-muted group-hover:text-cream"
                  }`}
                  strokeWidth={2.25}
                />
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Session footer */}
      <div className="flex items-center gap-2 rounded-lg border border-obsidian-border/50 px-3 py-2.5">
        <UserCircle2 className="h-8 w-8 text-cream-muted" strokeWidth={1.5} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-cream">{user?.email}</p>
          <p className="text-[10px] uppercase tracking-wider text-cream-muted">Archivist</p>
        </div>
        {onLogout && (
          <button
            onClick={onLogout}
            aria-label="Log out"
            className="shrink-0 text-cream-muted hover:text-accent-cool"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </div>
    </aside>
  );
}
