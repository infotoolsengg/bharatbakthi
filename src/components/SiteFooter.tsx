import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { formatViews } from "@/lib/format";
import { Eye, FileText } from "lucide-react";

export function SiteFooter() {
  const { data: categories } = trpc.posts.categories.useQuery();
  const { data: stats } = trpc.posts.stats.useQuery();

  return (
    <footer className="mt-16">
      <div className="temple-border" />
      <div className="bg-temple text-[hsl(44,100%,88%)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <img src="/assets/logo.png" alt="BharatBakthi" className="h-14 w-14 rounded-full object-cover" />
              <div>
                <div className="font-divine text-2xl font-bold text-[hsl(35,100%,62%)]">BharatBakthi</div>
                <div className="text-[10px] uppercase tracking-[0.25em] text-[hsl(43,74%,65%)]">
                  The Hindu Spiritual Site
                </div>
              </div>
            </div>
            <p className="mt-4 max-w-md font-body-serif text-sm leading-relaxed text-[hsl(44,60%,80%)]">
              A sacred collection of Slokas, Suprabhatams, Kavachams, Stotrams, Bhajans, Kirthans,
              devotional songs and divine discourses by revered Swamijis — for the spiritual
              awakening of every Hindu heart.
            </p>
            {stats && (
              <div className="mt-4 flex gap-6 text-sm text-[hsl(43,90%,65%)]">
                <span className="flex items-center gap-1.5">
                  <FileText className="h-4 w-4" /> {stats.totalPosts} sacred posts
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4" /> {formatViews(stats.totalViews)} views
                </span>
              </div>
            )}
          </div>

          <div>
            <h4 className="font-divine text-sm font-bold uppercase tracking-widest text-[hsl(35,100%,60%)]">
              Categories
            </h4>
            <ul className="mt-4 space-y-2 text-sm">
              {(categories ?? []).slice(0, 7).map((c) => (
                <li key={c.category}>
                  <Link
                    to={`/category/${c.category}`}
                    className="transition-colors hover:text-[hsl(35,100%,62%)]"
                  >
                    ॐ {c.categoryName} <span className="text-xs opacity-60">({c.count})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-divine text-sm font-bold uppercase tracking-widest text-[hsl(35,100%,60%)]">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/" className="hover:text-[hsl(35,100%,62%)]">Home</Link></li>
              <li><Link to="/news" className="font-semibold text-[hsl(43,90%,65%)] hover:text-[hsl(35,100%,62%)]">Hindu Spiritual News</Link></li>
              <li><Link to="/category/sloka" className="hover:text-[hsl(35,100%,62%)]">Daily Slokas</Link></li>
              <li><Link to="/category/swamijis" className="hover:text-[hsl(35,100%,62%)]">Swamiji Discourses</Link></li>
              <li><Link to="/category/songs" className="hover:text-[hsl(35,100%,62%)]">Devotional Songs</Link></li>
              <li><Link to="/search?q=suprabhatam" className="hover:text-[hsl(35,100%,62%)]">Suprabhatams</Link></li>
              <li><Link to="/search?q=kavacham" className="hover:text-[hsl(35,100%,62%)]">Kavachams</Link></li>
              <li><a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:text-[hsl(35,100%,62%)]">Sitemap</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-5 text-center text-xs text-[hsl(44,40%,70%)]">
          <div className="font-divine text-sm text-[hsl(43,74%,60%)]">॥ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ॥</div>
          <div className="mt-2">BharatBakthi © 2015–{new Date().getFullYear()} · The Hindu Spiritual Site · All rights reserved</div>
        </div>
      </div>
    </footer>
  );
}
