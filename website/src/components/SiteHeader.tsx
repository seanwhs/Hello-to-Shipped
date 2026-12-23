import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { BookOpen, Gamepad2, GraduationCap, Library, Menu, Search, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchDialog } from "@/components/SearchDialog";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/books", label: "Books", icon: BookOpen },
  { to: "/tutorials", label: "Tutorials", icon: GraduationCap },
  { to: "/game", label: "3D Game", icon: Gamepad2 },
  { to: "/library", label: "Library", icon: Library },
  { to: "/about", label: "About", icon: UserRound },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Ctrl/Cmd + K opens search — the convention readers expect.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 font-mono text-sm font-bold text-white">
            &lt;/&gt;
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-ink">From Hello to Shipped</span>
            <span className="block text-[11px] text-ink-soft">Modern HTML &amp; CSS · Draft Edition</span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                  isActive ? "bg-brand-100 text-brand-700" : "text-ink-soft hover:bg-brand-50 hover:text-ink",
                )
              }
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setSearchOpen(true)}>
            <Search className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-ink/15 px-1.5 font-mono text-[10px] text-ink-faint md:inline">
              Ctrl K
            </kbd>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-ink/10 bg-paper px-4 pb-4 pt-2 lg:hidden" aria-label="Mobile">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold",
                  isActive ? "bg-brand-100 text-brand-700" : "text-ink-soft hover:bg-brand-50",
                )
              }
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
      )}

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
