import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Seo } from "@/components/Seo";
import { AdSlot } from "@/components/AdSlot";
import { NewsCard } from "@/components/NewsCard";
import type { NewsItem } from "@contracts/types";
import { Newspaper, RefreshCw, Rss } from "lucide-react";

const PAGE_SIZE = 24;

export default function NewsPage() {
  const [source, setSource] = useState<string | undefined>(undefined);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const { data: sources } = trpc.news.sources.useQuery();
  const { data, isLoading, isFetching } = trpc.news.list.useQuery({
    source,
    limit,
    offset: 0,
  });

  const rows: NewsItem[] = data?.rows ?? [];
  const total = data?.total ?? 0;
  const hasMore = rows.length < total;

  return (
    <div className="mandala-bg">
      <Seo
        title="Hindu Spiritual News — Latest Hindu Religious News & Updates | BharatBakthi"
        description="The latest Hindu spiritual news from across Bharat in one place — temples, festivals, dharma, Vedic wisdom and religious updates from trusted sources, refreshed every hour."
      />

      {/* Header */}
      <section className="relative overflow-hidden bg-temple">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center md:py-16">
          <div className="om-divider mx-auto max-w-md">
            <span className="font-divine text-3xl text-[hsl(35,100%,62%)]">ॐ</span>
          </div>
          <h1 className="mt-4 font-divine text-3xl font-bold leading-tight text-white md:text-4xl">
            Hindu <span className="text-[hsl(35,100%,60%)]">Spiritual News</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-body-serif text-sm text-[hsl(44,80%,88%)] md:text-base">
            One divine destination for the latest Hindu religious news — temples, festivals,
            dharma and Vedic wisdom from trusted sources, refreshed every hour.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => { setSource(undefined); setLimit(PAGE_SIZE); }}
              className={`rounded-full px-4 py-1.5 font-divine text-xs font-bold uppercase tracking-wider transition ${
                !source
                  ? "bg-[hsl(27,96%,54%)] text-[hsl(6,78%,14%)]"
                  : "border border-[hsl(43,74%,49%)]/50 text-[hsl(44,100%,88%)] hover:bg-white/10"
              }`}
            >
              All Sources
            </button>
            {(sources ?? []).map((s) => (
              <button
                key={s.source}
                onClick={() => { setSource(s.source); setLimit(PAGE_SIZE); }}
                className={`rounded-full px-4 py-1.5 font-divine text-xs font-bold uppercase tracking-wider transition ${
                  source === s.source
                    ? "bg-[hsl(27,96%,54%)] text-[hsl(6,78%,14%)]"
                    : "border border-[hsl(43,74%,49%)]/50 text-[hsl(44,100%,88%)] hover:bg-white/10"
                }`}
              >
                {s.source} <span className="opacity-70">({s.count})</span>
              </button>
            ))}
          </div>
        </div>
        <div className="temple-border" />
      </section>

      {/* Leaderboard ad */}
      <div className="mx-auto max-w-7xl px-4 pt-8">
        <AdSlot slot="5000000001" format="horizontal" minHeight={90} />
      </div>

      {/* News grid */}
      <section className="mx-auto max-w-7xl px-4 pt-10">
        {isLoading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-[hsl(43,50%,86%)] bg-white shadow-sm">
                <div className="ad-loading aspect-[16/10]" />
                <div className="space-y-2 p-3.5">
                  <div className="ad-loading h-4 w-3/4 rounded" />
                  <div className="ad-loading h-3 w-full rounded" />
                  <div className="ad-loading h-3 w-2/3 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && !rows.length && (
          <div className="rounded-xl border border-[hsl(43,50%,85%)] bg-white p-12 text-center shadow-sm">
            <Rss className="mx-auto h-10 w-10 text-[hsl(27,96%,50%)]" />
            <h2 className="mt-4 font-divine text-xl font-bold text-[hsl(8,74%,22%)]">
              Gathering the latest news…
            </h2>
            <p className="mt-2 font-body-serif text-sm text-[hsl(20,30%,45%)]">
              Our news desk is fetching fresh stories from all sources. Please check back in a moment.
            </p>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rows.map((item, i) => (
            <NewsItemOrAd key={item.id} item={item} index={i} />
          ))}
        </div>

        {/* Load more */}
        {hasMore && (
          <div className="mt-10 text-center">
            <button
              onClick={() => setLimit((l) => l + PAGE_SIZE)}
              disabled={isFetching}
              className="inline-flex items-center gap-2 rounded-full bg-temple px-8 py-3 font-divine text-sm font-bold uppercase tracking-wider text-white shadow-lg transition hover:opacity-90 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
              {isFetching ? "Loading…" : "Load More News"}
            </button>
            <div className="mt-2 text-xs text-[hsl(20,30%,50%)]">
              Showing {rows.length} of {total} stories
            </div>
          </div>
        )}

        {/* Bottom note */}
        <p className="mt-12 border-t border-[hsl(43,50%,86%)] pt-6 text-center font-body-serif text-xs italic text-[hsl(20,30%,52%)]">
          <Newspaper className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />
          Headlines link to the original publishers. BharatBakthi curates these feeds as a service
          to devotees; all articles belong to their respective sources.
        </p>
      </section>
    </div>
  );
}

function NewsItemOrAd({ item, index }: { item: NewsItem; index: number }) {
  // In-feed ad after every 8th card
  if ((index + 1) % 8 === 0) {
    return (
      <>
        <NewsCard item={item} />
        <div className="sm:col-span-2 lg:col-span-1 xl:col-span-1">
          <AdSlot slot="5000000002" format="rectangle" minHeight={250} label="Advertisement" className="h-full" />
        </div>
      </>
    );
  }
  return <NewsCard item={item} />;
}
