import { useParams } from "react-router";
import { useState, Fragment } from "react";
import { trpc } from "@/providers/trpc";
import { Seo } from "@/components/Seo";
import { AdSlot } from "@/components/AdSlot";
import { PostCard } from "@/components/PostCard";
import { Sidebar } from "@/components/Sidebar";
import { ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE = 12;

const CATEGORY_META: Record<string, { name: string; desc: string }> = {
  sloka: { name: "Sloka", desc: "Sacred Hindu slokas, stotrams, kavachams and suprabhatams for daily worship and divine protection." },
  "spiritual-places": { name: "Spiritual Places", desc: "Holy temples and sacred spiritual destinations of Bharat." },
  swamijis: { name: "Swamijis", desc: "Enlightening Vedanta discourses by revered Swamijis and spiritual masters." },
  bhajans: { name: "Bhajans", desc: "Devotional bhajans that fill the heart with divine love." },
  kirthans: { name: "Kirthans", desc: "Sacred kirthans praising the divine names of the Lord." },
  songs: { name: "Songs", desc: "Melodious devotional songs in praise of Hindu deities." },
  "spritual-articles": { name: "Spiritual Articles", desc: "Wisdom-filled articles on Hinduism, dharma and spiritual living." },
  uncategorized: { name: "More Posts", desc: "More sacred posts from BharatBakthi." },
};

export default function CategoryPage() {
  const { category = "" } = useParams<{ category: string }>();
  const [page, setPage] = useState(0);
  const { data } = trpc.posts.list.useQuery({
    category,
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
    sort: "popular",
  });

  const meta = CATEGORY_META[category] ?? { name: category, desc: "" };
  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

  return (
    <div className="mandala-bg mx-auto max-w-7xl px-4 pt-8">
      <Seo
        title={`${meta.name} — BharatBakthi | The Hindu Spiritual Site`}
        description={meta.desc || `${meta.name} posts on BharatBakthi, the Hindu spiritual site.`}
      />

      {/* Category header */}
      <div className="rounded-2xl bg-temple p-6 text-center shadow-lg md:p-8">
        <div className="om-divider mx-auto max-w-xs">
          <span className="font-divine text-2xl text-[hsl(35,100%,62%)]">ॐ</span>
        </div>
        <h1 className="mt-3 font-divine text-3xl font-bold text-white md:text-4xl">{meta.name}</h1>
        {meta.desc && (
          <p className="mx-auto mt-2 max-w-xl font-body-serif text-sm text-[hsl(44,80%,85%)]">{meta.desc}</p>
        )}
        {data && (
          <div className="mt-3 text-xs uppercase tracking-widest text-[hsl(43,74%,65%)]">
            {data.total} sacred posts
          </div>
        )}
      </div>

      <div className="mt-6">
        <AdSlot slot="3000000001" format="horizontal" minHeight={90} />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.rows ?? []).map((p, i) => (
              <Fragment key={p.id}>
                <PostCard post={p} />
                {/* in-feed ad after 6th post */}
                {i === 5 && <AdSlot slot="3000000002" className="sm:col-span-2 lg:col-span-3" minHeight={110} />}
              </Fragment>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                disabled={page === 0}
                onClick={() => { setPage(page - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                className="flex items-center gap-1 rounded-lg border border-[hsl(8,60%,40%)] px-4 py-2 text-sm font-semibold text-[hsl(8,60%,30%)] transition hover:bg-[hsl(8,74%,23%)] hover:text-white disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <span className="font-divine text-sm font-bold text-[hsl(8,60%,30%)]">
                {page + 1} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages - 1}
                onClick={() => { setPage(page + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                className="flex items-center gap-1 rounded-lg border border-[hsl(8,60%,40%)] px-4 py-2 text-sm font-semibold text-[hsl(8,60%,30%)] transition hover:bg-[hsl(8,74%,23%)] hover:text-white disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {data && !data.rows.length && (
            <div className="rounded-xl border border-dashed border-[hsl(30,40%,70%)] p-16 text-center text-[hsl(20,30%,45%)]">
              No posts in this category yet.
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-40 lg:self-start">
          <Sidebar adSlotTop="3000000003" adSlotBottom="3000000004" />
        </div>
      </div>
    </div>
  );
}
