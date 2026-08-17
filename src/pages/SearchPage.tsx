import { useSearchParams } from "react-router";
import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Seo } from "@/components/Seo";
import { AdSlot } from "@/components/AdSlot";
import { PostCard } from "@/components/PostCard";
import { Search as SearchIcon } from "lucide-react";

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const [page, setPage] = useState(0);
  const { data, isLoading } = trpc.posts.list.useQuery({
    search: q,
    limit: 18,
    offset: page * 18,
    sort: "popular",
  });
  const totalPages = data ? Math.ceil(data.total / 18) : 0;

  return (
    <div className="mandala-bg mx-auto max-w-7xl px-4 pt-8">
      <Seo title={`Search: ${q} — BharatBakthi`} description={`Search results for ${q} on BharatBakthi.`} />

      <div className="rounded-2xl bg-temple p-6 text-center shadow-lg">
        <h1 className="flex items-center justify-center gap-3 font-divine text-2xl font-bold text-white md:text-3xl">
          <SearchIcon className="h-6 w-6 text-[hsl(35,100%,60%)]" />
          Results for “{q}”
        </h1>
        {data && (
          <div className="mt-2 text-xs uppercase tracking-widest text-[hsl(43,74%,65%)]">
            {data.total} sacred posts found
          </div>
        )}
      </div>

      <div className="mt-6">
        <AdSlot slot="5000000001" format="horizontal" minHeight={90} />
      </div>

      {isLoading && <div className="py-20 text-center text-[hsl(20,30%,45%)]">Searching…</div>}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {(data?.rows ?? []).map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>

      {data && !data.rows.length && (
        <div className="rounded-xl border border-dashed border-[hsl(30,40%,70%)] p-16 text-center">
          <div className="font-divine text-3xl text-[hsl(8,60%,35%)]">ॐ</div>
          <p className="mt-3 text-[hsl(20,30%,45%)]">No posts matched your search. Try “suprabhatam”, “kavacham”, “Hanuman”…</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            className="rounded-lg border border-[hsl(8,60%,40%)] px-4 py-2 text-sm font-semibold text-[hsl(8,60%,30%)] hover:bg-[hsl(8,74%,23%)] hover:text-white disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-divine text-sm font-bold text-[hsl(8,60%,30%)]">{page + 1} / {totalPages}</span>
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage(page + 1)}
            className="rounded-lg border border-[hsl(8,60%,40%)] px-4 py-2 text-sm font-semibold text-[hsl(8,60%,30%)] hover:bg-[hsl(8,74%,23%)] hover:text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
