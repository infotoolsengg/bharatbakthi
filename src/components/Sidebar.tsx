import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { formatViews, ytThumb } from "@/lib/format";
import { AdSlot } from "@/components/AdSlot";
import { Eye, Flame } from "lucide-react";

export function Sidebar({ adSlotTop, adSlotBottom }: { adSlotTop?: string; adSlotBottom?: string }) {
  const { data: trending } = trpc.posts.trending.useQuery({ limit: 6 });
  const { data: categories } = trpc.posts.categories.useQuery();

  return (
    <aside className="space-y-6">
      {/* Ad rectangle */}
      <AdSlot slot={adSlotTop ?? "2000000001"} minHeight={250} />

      {/* Most viewed */}
      <div className="overflow-hidden rounded-xl border border-[hsl(43,50%,82%)] bg-white shadow-md">
        <div className="bg-temple px-4 py-3">
          <h3 className="flex items-center gap-2 font-divine text-sm font-bold uppercase tracking-widest text-[hsl(35,100%,62%)]">
            <Flame className="h-4 w-4" /> Most Revered
          </h3>
        </div>
        <div className="divide-y divide-[hsl(43,40%,90%)]">
          {(trending ?? []).map((p, i) => (
            <Link key={p.id} to={`/${p.slug}`} className="group flex gap-3 p-3 transition hover:bg-[hsl(44,70%,96%)]">
              <span className="font-divine text-xl font-bold text-[hsl(43,74%,55%)]">{String(i + 1).padStart(2, "0")}</span>
              <img
                src={ytThumb(p.youtubeIds, p.imageUrl)}
                alt={p.title}
                loading="lazy"
                onError={(e) => {
                  const el = e.currentTarget;
                  if (!el.dataset.fbk) {
                    el.dataset.fbk = "1";
                    el.src = "/assets/hero.jpg";
                  }
                }}
                className="h-14 w-20 shrink-0 rounded-md object-cover"
              />
              <div className="min-w-0">
                <div className="line-clamp-2 text-[13px] font-semibold leading-snug text-[hsl(8,60%,25%)] group-hover:text-[hsl(27,96%,45%)]">
                  {p.title}
                </div>
                <div className="mt-1 flex items-center gap-1 text-[10px] text-[hsl(30,25%,55%)]">
                  <Eye className="h-3 w-3" /> {formatViews(p.views)} views
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="overflow-hidden rounded-xl border border-[hsl(43,50%,82%)] bg-white shadow-md">
        <div className="bg-temple px-4 py-3">
          <h3 className="font-divine text-sm font-bold uppercase tracking-widest text-[hsl(35,100%,62%)]">
            Sacred Categories
          </h3>
        </div>
        <div className="p-2">
          {(categories ?? []).map((c) => (
            <Link
              key={c.category}
              to={`/category/${c.category}`}
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-[hsl(8,60%,25%)] transition hover:bg-[hsl(27,96%,54%)]/15 hover:text-[hsl(27,96%,40%)]"
            >
              <span>ॐ {c.categoryName}</span>
              <span className="rounded-full bg-[hsl(43,60%,88%)] px-2 py-0.5 text-[10px] font-bold text-[hsl(8,60%,30%)]">
                {c.count}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Second ad */}
      <AdSlot slot={adSlotBottom ?? "2000000002"} minHeight={250} format="rectangle" />
    </aside>
  );
}
