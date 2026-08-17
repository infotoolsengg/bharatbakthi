import { Link, NavLink, useNavigate } from "react-router";
import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { formatViews } from "@/lib/format";
import { Search, Menu, X, Eye, Shield, Newspaper } from "lucide-react";

const CATEGORY_LINKS = [
  { slug: "sloka", name: "Sloka" },
  { slug: "spiritual-places", name: "Spiritual Places" },
  { slug: "swamijis", name: "Swamijis" },
  { slug: "bhajans", name: "Bhajans" },
  { slug: "kirthans", name: "Kirthans" },
  { slug: "songs", name: "Songs" },
  { slug: "spritual-articles", name: "Spiritual Articles" },
];

export function SiteHeader() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: trending } = trpc.posts.trending.useQuery({ limit: 8 });
  const { data: stats } = trpc.posts.stats.useQuery();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) {
      navigate(`/search?q=${encodeURIComponent(q.trim())}`);
      setMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 shadow-lg shadow-[hsl(8,74%,15%,0.25)]">
      {/* Trending ticker */}
      <div className="bg-[hsl(6,78%,14%)] text-[hsl(44,100%,88%)]">
        <div className="mx-auto flex max-w-7xl items-center gap-3 overflow-hidden px-4 py-1.5">
          <span className="shrink-0 rounded bg-[hsl(27,96%,54%)] px-2 py-0.5 font-divine text-[11px] font-bold uppercase tracking-wider text-[hsl(6,78%,14%)]">
            Trending Now
          </span>
          <div className="relative flex-1 overflow-hidden">
            <div className="ticker-track flex w-max gap-10 text-xs">
              {[...(trending ?? []), ...(trending ?? [])].map((p, i) => (
                <Link
                  key={p.id + "-" + i}
                  to={`/${p.slug}`}
                  className="whitespace-nowrap transition-colors hover:text-[hsl(35,100%,60%)]"
                >
                  ॐ {p.title}
                </Link>
              ))}
              {!trending?.length && <span className="text-xs">ॐ Welcome to BharatBakthi — The Hindu Spiritual Site ॐ</span>}
            </div>
          </div>
          {stats && (
            <span className="hidden shrink-0 items-center gap-1 text-[11px] text-[hsl(43,74%,65%)] md:flex">
              <Eye className="h-3 w-3" /> {formatViews(stats.totalViews)} devotees visited
            </span>
          )}
        </div>
      </div>

      {/* Main header */}
      <div className="bg-temple">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          {/* Mobile menu btn */}
          <button
            className="rounded p-1.5 text-[hsl(44,100%,88%)] hover:bg-white/10 lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/assets/logo.png"
              alt="BharatBakthi Logo"
              className="logo-glow h-14 w-14 rounded-full object-cover md:h-16 md:w-16"
            />
            <div className="leading-tight">
              <div className="font-divine text-2xl font-bold tracking-wide text-transparent md:text-3xl"
                style={{ backgroundImage: "linear-gradient(135deg, hsl(35,100%,65%), hsl(43,90%,60%), hsl(27,96%,60%))", WebkitBackgroundClip: "text", backgroundClip: "text" }}>
                BharatBakthi
              </div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-[hsl(43,74%,65%)] md:text-[11px]">
                Hindu Religious &amp; Spiritual Awakening
              </div>
            </div>
          </Link>

          <div className="flex-1" />

          {/* Search desktop */}
          <form onSubmit={submit} className="hidden w-72 items-center overflow-hidden rounded-full border border-[hsl(43,74%,45%)]/50 bg-white/10 backdrop-blur md:flex">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search slokas, bhajans, mantras…"
              className="w-full bg-transparent px-4 py-2 text-sm text-white placeholder:text-white/50 focus:outline-none"
            />
            <button className="px-3 text-[hsl(35,100%,60%)]" aria-label="Search">
              <Search className="h-4 w-4" />
            </button>
          </form>

          {user?.role === "admin" && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-full border border-[hsl(43,74%,49%)]/60 px-3 py-1.5 text-xs font-semibold text-[hsl(43,90%,65%)] transition hover:bg-[hsl(43,74%,49%)]/20 md:flex"
            >
              <Shield className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
        </div>

        {/* Category nav desktop */}
        <nav className="hidden border-t border-white/10 lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-1 px-4">
            {CATEGORY_LINKS.map((c) => (
              <NavLink
                key={c.slug}
                to={`/category/${c.slug}`}
                className={({ isActive }) =>
                  `px-4 py-2.5 font-divine text-[13px] font-semibold uppercase tracking-wider transition-colors ${
                    isActive
                      ? "bg-[hsl(27,96%,54%)] text-[hsl(6,78%,14%)]"
                      : "text-[hsl(44,100%,88%)] hover:bg-white/10 hover:text-[hsl(35,100%,62%)]"
                  }`
                }
              >
                {c.name}
              </NavLink>
            ))}
            <NavLink
              to="/news"
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-4 py-2.5 font-divine text-[13px] font-bold uppercase tracking-wider transition-colors ${
                  isActive
                    ? "bg-[hsl(27,96%,54%)] text-[hsl(6,78%,14%)]"
                    : "text-[hsl(35,100%,62%)] hover:bg-white/10"
                }`
              }
            >
              <Newspaper className="h-3.5 w-3.5" /> News
            </NavLink>
          </div>
        </nav>
      </div>
      <div className="temple-border" />

      {/* Mobile menu */}
      {menuOpen && (
        <div className="bg-temple px-4 pb-4 lg:hidden">
          <form onSubmit={submit} className="mb-3 flex items-center overflow-hidden rounded-full border border-[hsl(43,74%,45%)]/50 bg-white/10">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search slokas, bhajans…"
              className="w-full bg-transparent px-4 py-2 text-sm text-white placeholder:text-white/50 focus:outline-none"
            />
            <button className="px-3 text-[hsl(35,100%,60%)]" aria-label="Search">
              <Search className="h-4 w-4" />
            </button>
          </form>
          <div className="grid grid-cols-2 gap-1">
            {CATEGORY_LINKS.map((c) => (
              <Link
                key={c.slug}
                to={`/category/${c.slug}`}
                onClick={() => setMenuOpen(false)}
                className="rounded px-3 py-2 font-divine text-sm font-semibold uppercase tracking-wider text-[hsl(44,100%,88%)] hover:bg-white/10"
              >
                {c.name}
              </Link>
            ))}
            <Link
              to="/news"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-1.5 rounded px-3 py-2 font-divine text-sm font-bold uppercase tracking-wider text-[hsl(35,100%,62%)] hover:bg-white/10"
            >
              <Newspaper className="h-4 w-4" /> News
            </Link>
            {user?.role === "admin" && (
              <Link to="/admin" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 font-divine text-sm font-semibold uppercase text-[hsl(43,90%,65%)]">
                Admin Panel
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
