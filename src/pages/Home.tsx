import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Seo } from "@/components/Seo";
import { AdSlot } from "@/components/AdSlot";
import { PostCard } from "@/components/PostCard";
import { NewsCard } from "@/components/NewsCard";
import { Sidebar } from "@/components/Sidebar";
import { formatViews, ytThumb } from "@/lib/format";
import { Eye, Play, Sparkles, Newspaper } from "lucide-react";

export default function Home() {
  const { data: trending } = trpc.posts.trending.useQuery({ limit: 10 });
  const { data: latest } = trpc.posts.list.useQuery({ limit: 12, sort: "latest" });
  const { data: slokas } = trpc.posts.list.useQuery({ category: "sloka", limit: 8, sort: "popular" });
  const { data: songs } = trpc.posts.list.useQuery({ category: "songs", limit: 8, sort: "popular" });
  const { data: swamijis } = trpc.posts.list.useQuery({ category: "swamijis", limit: 8, sort: "popular" });
  const { data: news } = trpc.news.latest.useQuery({ limit: 8 });

  const hero = trending?.[0];
  const heroSide = trending?.slice(1, 4) ?? [];

  return (
    <div className="mandala-bg">
      <Seo
        title="BharatBakthi — The Hindu Spiritual Site | Slokas, Bhajans, Kirthans & Mantras"
        description="A sacred collection of Hindu Slokas, Suprabhatams, Kavachams, Stotrams, Bhajans, Kirthans, devotional songs and Swamiji discourses for spiritual awakening."
        image="/assets/hero.jpg"
      />

      {/* ======= HERO ======= */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="/assets/hero.jpg" alt="Sacred Hindu temple at sunrise" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(6,78%,10%)]/60 via-[hsl(6,78%,12%)]/55 to-[hsl(6,78%,12%)]/95" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-14 md:pt-20">
          <div className="text-center">
            <div className="om-divider mx-auto max-w-md">
              <span className="font-divine text-3xl text-[hsl(35,100%,62%)]">ॐ</span>
            </div>
            <h1 className="mt-4 font-divine text-3xl font-bold leading-tight text-white md:text-5xl">
              Divine Hindu <span className="text-[hsl(35,100%,60%)]">Spiritual Awakening</span>
            </h1>
            <p className="mx-auto mt-3 max-w-2xl font-body-serif text-sm text-[hsl(44,80%,88%)] md:text-base">
              Sacred Slokas · Soulful Bhajans · Divine Kirthans · Powerful Mantras · Wisdom of Swamijis
            </p>
          </div>

          {/* Featured video grid */}
          {hero && (
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {/* Main featured */}
              <Link
                to={`/${hero.slug}`}
                className="group relative overflow-hidden rounded-2xl border-2 border-[hsl(43,74%,49%)]/70 shadow-2xl lg:col-span-2"
              >
                <img
                  src={ytThumb(hero.youtubeIds, hero.imageUrl)}
                  alt={hero.title}
                  onError={(e) => {
                    const el = e.currentTarget;
                    if (!el.dataset.fbk) {
                      el.dataset.fbk = "1";
                      el.src = "/assets/hero.jpg";
                    }
                  }}
                  className="aspect-[16/9] w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[hsl(43,90%,60%)] bg-[hsl(8,74%,25%)]/85 backdrop-blur transition group-hover:scale-110">
                    <Play className="ml-1 h-7 w-7 fill-[hsl(35,100%,62%)] text-[hsl(35,100%,62%)]" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <span className="rounded bg-[hsl(27,96%,54%)] px-2 py-0.5 font-divine text-[10px] font-bold uppercase tracking-wider text-[hsl(6,78%,14%)]">
                    {hero.categoryName}
                  </span>
                  <h2 className="mt-2 font-divine text-xl font-bold text-white md:text-2xl">{hero.title}</h2>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[hsl(44,80%,85%)]">
                    <Eye className="h-3.5 w-3.5" /> {formatViews(hero.views)} views · Most revered on BharatBakthi
                  </div>
                </div>
              </Link>

              {/* Side featured */}
              <div className="flex flex-col gap-4">
                {heroSide.map((p) => (
                  <Link key={p.id} to={`/${p.slug}`} className="group flex flex-1 gap-3 overflow-hidden rounded-xl border border-[hsl(43,74%,49%)]/40 bg-[hsl(6,60%,16%)]/80 p-2.5 backdrop-blur transition hover:border-[hsl(43,90%,60%)]">
                    <img
                      src={ytThumb(p.youtubeIds, p.imageUrl)}
                      alt={p.title}
                      onError={(e) => {
                        const el = e.currentTarget;
                        if (!el.dataset.fbk) {
                          el.dataset.fbk = "1";
                          el.src = "/assets/hero.jpg";
                        }
                      }}
                      className="h-full w-24 shrink-0 rounded-lg object-cover sm:w-28"
                    />
                    <div className="flex min-w-0 flex-col justify-center">
                      <span className="font-divine text-[9px] font-bold uppercase tracking-widest text-[hsl(35,100%,60%)]">{p.categoryName}</span>
                      <span className="line-clamp-2 text-sm font-semibold leading-snug text-white group-hover:text-[hsl(35,100%,65%)]">{p.title}</span>
                      <span className="mt-1 flex items-center gap-1 text-[10px] text-[hsl(44,50%,75%)]">
                        <Eye className="h-3 w-3" /> {formatViews(p.views)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ======= Leaderboard Ad ======= */}
      <div className="mx-auto max-w-7xl px-4 pt-8">
        <AdSlot slot="1000000001" format="horizontal" minHeight={90} />
      </div>

      {/* ======= Trending strip ======= */}
      <section className="mx-auto max-w-7xl px-4 pt-10">
        <div className="flex items-end justify-between">
          <h2 className="section-heading flex items-center gap-2 font-divine text-2xl font-bold text-[hsl(8,74%,22%)]">
            <Sparkles className="h-5 w-5 text-[hsl(27,96%,50%)]" /> Trending Now
          </h2>
          <Link to="/category/sloka" className="text-sm font-semibold text-[hsl(27,96%,42%)] hover:underline">View all →</Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {(trending ?? []).slice(0, 5).map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      </section>

      {/* ======= Hindu Spiritual News strip ======= */}
      {news && news.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="section-heading flex items-center gap-2 font-divine text-2xl font-bold text-[hsl(8,74%,22%)]">
                <Newspaper className="h-5 w-5 text-[hsl(27,96%,50%)]" /> Hindu Spiritual News
              </h2>
              <p className="mt-2 font-body-serif text-sm italic text-[hsl(20,30%,45%)]">
                Latest from sacred sources across Bharat — updated hourly
              </p>
            </div>
            <Link to="/news" className="shrink-0 text-sm font-semibold text-[hsl(27,96%,42%)] hover:underline">
              All news →
            </Link>
          </div>
          {/* Mobile: swipe strip · Desktop: 4-col grid */}
          <div className="scrollbar-hide mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
            {news.map((item) => (
              <div key={item.id} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
                <NewsCard item={item} compact />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ======= Main content + sidebar ======= */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-12 lg:grid-cols-3">
        <div className="space-y-14 lg:col-span-2">
          {/* Sloka section */}
          <CategorySection
            title="Slokas & Stotrams"
            subtitle="Sacred hymns for daily worship"
            posts={slokas?.rows ?? []}
            moreLink="/category/sloka"
          />

          <AdSlot slot="1000000002" format="horizontal" minHeight={90} label="Advertisement" />

          {/* Songs section */}
          <CategorySection
            title="Devotional Songs"
            subtitle="Melodies that touch the divine"
            posts={songs?.rows ?? []}
            moreLink="/category/songs"
          />

          <AdSlot slot="1000000003" format="horizontal" minHeight={90} />

          {/* Swamijis section */}
          <CategorySection
            title="Swamiji Discourses"
            subtitle="Vedanta wisdom from revered masters"
            posts={swamijis?.rows ?? []}
            moreLink="/category/swamijis"
          />

          {/* Latest */}
          <section>
            <div className="flex items-end justify-between">
              <h2 className="section-heading font-divine text-2xl font-bold text-[hsl(8,74%,22%)]">Latest Posts</h2>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(latest?.rows ?? []).map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </section>

          <AdSlot slot="1000000004" format="horizontal" minHeight={90} />
        </div>

        {/* Sidebar */}
        <div className="lg:sticky lg:top-40 lg:self-start">
          <Sidebar />
        </div>
      </div>
    </div>
  );
}

function CategorySection({
  title,
  subtitle,
  posts,
  moreLink,
}: {
  title: string;
  subtitle: string;
  posts: import("@contracts/types").Post[];
  moreLink: string;
}) {
  if (!posts.length) return null;
  return (
    <section>
      <div className="flex items-end justify-between">
        <div>
          <h2 className="section-heading font-divine text-2xl font-bold text-[hsl(8,74%,22%)]">{title}</h2>
          <p className="mt-2 font-body-serif text-sm italic text-[hsl(20,30%,45%)]">{subtitle}</p>
        </div>
        <Link to={moreLink} className="shrink-0 text-sm font-semibold text-[hsl(27,96%,42%)] hover:underline">
          View all →
        </Link>
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
    </section>
  );
}
