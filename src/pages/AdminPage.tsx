import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Seo } from "@/components/Seo";
import { slugify, extractYoutubeId, formatDate, formatViews } from "@/lib/format";
import type { Post } from "@contracts/types";
import {
  Plus, Pencil, Trash2, X, Eye, FileText, Search, LogOut, Shield, Video, UserCog, Upload, BadgeCheck, TriangleAlert,
} from "lucide-react";

const CATEGORIES: Record<string, string> = {
  sloka: "Sloka",
  "spiritual-places": "Spiritual Places",
  swamijis: "Swamijis",
  bhajans: "Bhajans",
  kirthans: "Kirthans",
  songs: "Songs",
  "spritual-articles": "Spiritual Articles",
  uncategorized: "Uncategorized",
};

interface AuthorForm {
  name: string;
  role: string;
  image: string;
  bio: string;
}

/** Resize any image file to a 512×512 JPEG avatar data-URL (center crop). */
function fileToAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 512, 512);
        resolve(canvas.toDataURL("image/jpeg", 0.88));
      };
      img.onerror = () => reject(new Error("Could not read image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

interface FormState {
  title: string;
  slug: string;
  category: string;
  youtube: string;
  imageUrl: string;
  excerpt: string;
  contentHtml: string;
  tags: string;
  views: number;
  featured: boolean;
  publishedAt: string;
}

const emptyForm: FormState = {
  title: "",
  slug: "",
  category: "sloka",
  youtube: "",
  imageUrl: "",
  excerpt: "",
  contentHtml: "",
  tags: "",
  views: 0,
  featured: false,
  publishedAt: new Date().toISOString().slice(0, 10),
};

export default function AdminPage() {
  const { user, isLoading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Post | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleting, setDeleting] = useState<Post | null>(null);
  const [authorOpen, setAuthorOpen] = useState(false);
  const [authorForm, setAuthorForm] = useState<AuthorForm | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [ytInput, setYtInput] = useState("");
  const [ytError, setYtError] = useState("");

  const utils = trpc.useUtils();
  const { data: stats } = trpc.posts.stats.useQuery();
  const { data: authorProfile } = trpc.settings.author.useQuery(undefined, { enabled: !!user });
  const authorMut = trpc.settings.updateAuthor.useMutation({
    onSuccess: () => {
      utils.settings.author.invalidate();
      setAuthorOpen(false);
      setAuthorForm(null);
    },
  });
  const { data, isLoading: listLoading } = trpc.posts.list.useQuery(
    { search: search || undefined, limit: 15, offset: page * 15, sort: "latest" },
    { enabled: !!user },
  );

  const createMut = trpc.posts.create.useMutation({
    onSuccess: () => { utils.posts.invalidate(); closeForm(); },
  });
  const updateMut = trpc.posts.update.useMutation({
    onSuccess: () => { utils.posts.invalidate(); closeForm(); },
  });
  const deleteMut = trpc.posts.delete.useMutation({
    onSuccess: () => { utils.posts.invalidate(); setDeleting(null); },
  });

  function closeForm() {
    setEditing(null);
    setCreating(false);
    setForm(emptyForm);
    setYtInput("");
    setYtError("");
  }

  /** Parse whatever the admin pasted (full URLs, share links, IDs — one or many)
   *  and merge the detected video IDs into the form. */
  function addYoutubeFromInput() {
    const raw = ytInput.trim();
    if (!raw) return;
    const tokens = raw.split(/[\s,]+/).filter(Boolean);
    const good: string[] = [];
    const bad: string[] = [];
    for (const t of tokens) {
      const id = extractYoutubeId(t);
      if (id) good.push(id);
      else bad.push(t);
    }
    const current = form.youtube.split(/[\s,]+/).filter(Boolean);
    const merged = [...current];
    for (const id of good) if (!merged.includes(id)) merged.push(id);
    setForm({ ...form, youtube: merged.join(", ") });
    setYtInput(bad.join(" "));
    setYtError(
      bad.length
        ? "Couldn't read that link — paste a full YouTube URL like https://youtube.com/watch?v=XXXX"
        : "",
    );
  }

  function openEdit(p: Post) {
    let yt = "";
    let tags = "";
    try { yt = (JSON.parse(p.youtubeIds || "[]") as string[]).join(", "); } catch { /* */ }
    try { tags = (JSON.parse(p.tags || "[]") as string[]).join(", "); } catch { /* */ }
    setEditing(p);
    setForm({
      title: p.title,
      slug: p.slug,
      category: p.category,
      youtube: yt,
      imageUrl: p.imageUrl ?? "",
      excerpt: p.excerpt ?? "",
      contentHtml: p.contentHtml ?? "",
      tags,
      views: p.views,
      featured: p.featured,
      publishedAt: new Date(p.publishedAt).toISOString().slice(0, 10),
    });
  }

  function buildPayload() {
    const ytIds = form.youtube
      .split(/[\s,]+/)
      .map((s) => extractYoutubeId(s))
      .filter((x): x is string => !!x);
    const tagsArr = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
    return {
      slug: form.slug || slugify(form.title),
      title: form.title,
      category: form.category,
      categoryName: CATEGORIES[form.category] ?? form.category,
      excerpt: form.excerpt,
      contentHtml: form.contentHtml || `<p>${form.excerpt || form.title}</p>`,
      youtubeIds: JSON.stringify(ytIds),
      imageUrl: form.imageUrl || (ytIds[0] ? `https://i.ytimg.com/vi/${ytIds[0]}/hqdefault.jpg` : ""),
      tags: JSON.stringify(tagsArr),
      views: Number(form.views) || 0,
      featured: form.featured,
      publishedAt: new Date(form.publishedAt + "T00:00:00"),
    };
  }

  const saving = createMut.isPending || updateMut.isPending;
  const saveError = createMut.error?.message || updateMut.error?.message;

  if (isLoading) {
    return <div className="py-24 text-center text-[hsl(20,30%,45%)]">Checking access…</div>;
  }
  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <Shield className="mx-auto h-12 w-12 text-[hsl(8,60%,40%)]" />
        <h1 className="mt-4 font-divine text-2xl font-bold text-[hsl(8,74%,22%)]">Admin Access Required</h1>
        <p className="mt-2 text-sm text-[hsl(20,30%,45%)]">
          {user ? "Your account does not have admin privileges." : "Please sign in to manage posts."}
        </p>
        <Link to="/login" className="mt-6 inline-block rounded-lg bg-[hsl(8,74%,25%)] px-6 py-2.5 font-semibold text-white hover:bg-[hsl(8,74%,30%)]">
          Sign in with Kimi
        </Link>
      </div>
    );
  }

  const formOpen = creating || !!editing;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8">
      <Seo title="Admin — BharatBakthi" description="BharatBakthi administration panel." />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-temple p-6 shadow-lg">
        <div>
          <h1 className="font-divine text-2xl font-bold text-white md:text-3xl">Admin Panel</h1>
          <p className="mt-1 text-sm text-[hsl(44,70%,80%)]">
            Manage all sacred posts · Signed in as {user.name || "Admin"}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setAuthorForm(authorProfile ?? { name: "", role: "", image: "", bio: "" });
              setAuthorOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg border border-[hsl(43,74%,49%)]/70 px-4 py-2.5 text-sm font-semibold text-[hsl(43,90%,65%)] transition hover:bg-[hsl(43,74%,49%)]/20"
          >
            <UserCog className="h-4 w-4" /> Author Profile
          </button>
          <button
            onClick={() => { setCreating(true); setEditing(null); setForm(emptyForm); }}
            className="flex items-center gap-2 rounded-lg bg-[hsl(27,96%,54%)] px-4 py-2.5 font-semibold text-[hsl(6,78%,14%)] transition hover:bg-[hsl(33,100%,58%)]"
          >
            <Plus className="h-4 w-4" /> New Post
          </button>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-lg border border-white/30 px-4 py-2.5 text-sm text-white/80 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-xl border border-[hsl(43,50%,82%)] bg-white p-5 shadow-sm">
            <div className="rounded-full bg-[hsl(27,96%,54%)]/15 p-3"><FileText className="h-6 w-6 text-[hsl(27,96%,45%)]" /></div>
            <div>
              <div className="font-divine text-2xl font-bold text-[hsl(8,74%,22%)]">{stats.totalPosts}</div>
              <div className="text-xs uppercase tracking-widest text-[hsl(20,30%,50%)]">Total Posts</div>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-xl border border-[hsl(43,50%,82%)] bg-white p-5 shadow-sm">
            <div className="rounded-full bg-[hsl(27,96%,54%)]/15 p-3"><Eye className="h-6 w-6 text-[hsl(27,96%,45%)]" /></div>
            <div>
              <div className="font-divine text-2xl font-bold text-[hsl(8,74%,22%)]">{formatViews(stats.totalViews)}</div>
              <div className="text-xs uppercase tracking-widest text-[hsl(20,30%,50%)]">Total Views</div>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="mt-6 flex items-center gap-2 rounded-xl border border-[hsl(43,50%,82%)] bg-white px-4 py-2.5 shadow-sm">
        <Search className="h-4 w-4 text-[hsl(30,30%,55%)]" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          placeholder="Search posts by title or tag…"
          className="w-full bg-transparent text-sm focus:outline-none"
        />
      </div>

      {/* Posts table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[hsl(43,50%,82%)] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[hsl(44,60%,93%)] text-left font-divine text-[11px] uppercase tracking-widest text-[hsl(8,60%,30%)]">
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(43,40%,92%)]">
              {(data?.rows ?? []).map((p) => (
                <tr key={p.id} className="transition hover:bg-[hsl(44,70%,97%)]">
                  <td className="max-w-[180px] px-4 py-3 md:max-w-md">
                    <Link to={`/${p.slug}`} className="block truncate font-medium text-[hsl(8,60%,28%)] hover:text-[hsl(27,96%,42%)]">
                      {p.title}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="rounded-full bg-[hsl(43,60%,90%)] px-2 py-0.5 text-[11px] font-semibold text-[hsl(8,60%,30%)]">
                      {p.categoryName}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[hsl(20,25%,40%)]">{formatViews(p.views)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-[hsl(20,25%,40%)]">{formatDate(p.publishedAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button onClick={() => openEdit(p)} className="mr-2 rounded-lg border border-[hsl(43,60%,70%)] p-2 text-[hsl(30,50%,40%)] transition hover:bg-[hsl(43,80%,90%)]" title="Edit">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setDeleting(p)} className="rounded-lg border border-red-200 p-2 text-red-500 transition hover:bg-red-50" title="Delete">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {listLoading && <div className="p-8 text-center text-sm text-[hsl(20,30%,50%)]">Loading posts…</div>}
        {data && !data.rows.length && <div className="p-8 text-center text-sm text-[hsl(20,30%,50%)]">No posts found.</div>}

        {/* Pagination */}
        {data && data.total > 15 && (
          <div className="flex items-center justify-center gap-3 border-t border-[hsl(43,40%,92%)] py-4">
            <button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Previous</button>
            <span className="text-xs font-semibold">{page + 1} / {Math.ceil(data.total / 15)}</span>
            <button disabled={page >= Math.ceil(data.total / 15) - 1} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Next</button>
          </div>
        )}
      </div>

      {/* ====== Create / Edit modal ====== */}
      {formOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-10 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between rounded-t-2xl bg-temple px-6 py-4">
              <h2 className="font-divine text-lg font-bold text-white">
                {editing ? "Edit Post" : "Create New Post"}
              </h2>
              <button onClick={closeForm} className="rounded p-1 text-white/70 hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>

            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
              <Field label="Title *">
                <input
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((f) => ({ ...f, title, slug: editing ? f.slug : slugify(title) }));
                  }}
                  className="input-admin"
                  placeholder="e.g. Durga Kavacham"
                />
              </Field>

              <Field label="Slug (URL) *">
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="input-admin font-mono text-xs" />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Category *">
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-admin">
                    {Object.entries(CATEGORIES).map(([slug, name]) => (
                      <option key={slug} value={slug}>{name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Published date">
                  <input type="date" value={form.publishedAt} onChange={(e) => setForm({ ...form, publishedAt: e.target.value })} className="input-admin" />
                </Field>
              </div>

              <Field label="YouTube video(s) — paste a link and press Enter">
                <div className="flex items-center gap-2">
                  <Video className="h-4 w-4 shrink-0 text-[hsl(27,96%,50%)]" />
                  <input
                    value={ytInput}
                    onChange={(e) => setYtInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addYoutubeFromInput();
                      }
                    }}
                    onBlur={addYoutubeFromInput}
                    className="input-admin"
                    placeholder="Paste YouTube link — e.g. https://youtube.com/watch?v=…"
                  />
                </div>
                {ytError && <p className="mt-1.5 text-xs text-red-500">{ytError}</p>}
                {(() => {
                  const ids = form.youtube.split(/[\s,]+/).filter(Boolean);
                  if (!ids.length) return null;
                  return (
                    <div className="mt-3 space-y-2">
                      {ids.map((id) => (
                        <YoutubeChip
                          key={id}
                          id={id}
                          onRemove={() =>
                            setForm({ ...form, youtube: ids.filter((x) => x !== id).join(", ") })
                          }
                          onUseTitle={(t) =>
                            setForm({
                              ...form,
                              title: t,
                              slug: editing ? form.slug : slugify(t),
                            })
                          }
                        />
                      ))}
                    </div>
                  );
                })()}
              </Field>

              <Field label="Featured image URL (optional — YouTube thumbnail used if empty)">
                <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="input-admin" placeholder="https://…" />
              </Field>

              <Field label="Excerpt / short description">
                <textarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} rows={2} className="input-admin" />
              </Field>

              <Field label="Content (HTML allowed — paragraphs, links)">
                <textarea value={form.contentHtml} onChange={(e) => setForm({ ...form, contentHtml: e.target.value })} rows={6} className="input-admin font-mono text-xs" placeholder="<p>Sacred content…</p>" />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Tags (comma separated)">
                  <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="input-admin" placeholder="Durga, Kavacham" />
                </Field>
                <Field label="Views">
                  <input type="number" min={0} value={form.views} onChange={(e) => setForm({ ...form, views: parseInt(e.target.value) || 0 })} className="input-admin" />
                </Field>
                <Field label="Featured">
                  <label className="flex h-[42px] items-center gap-2 text-sm">
                    <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="h-4 w-4 accent-[hsl(27,96%,54%)]" />
                    Show as featured
                  </label>
                </Field>
              </div>

              {saveError && (
                <div className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600">{saveError}</div>
              )}
            </div>

            <div className="flex justify-end gap-3 rounded-b-2xl border-t bg-[hsl(44,60%,96%)] px-6 py-4">
              <button onClick={closeForm} className="rounded-lg border px-5 py-2 text-sm font-semibold">Cancel</button>
              <button
                disabled={!form.title || saving}
                onClick={() => {
                  const payload = buildPayload();
                  if (editing) updateMut.mutate({ id: editing.id, ...payload });
                  else createMut.mutate(payload);
                }}
                className="rounded-lg bg-[hsl(8,74%,25%)] px-6 py-2 text-sm font-bold text-white transition hover:bg-[hsl(27,96%,45%)] disabled:opacity-50"
              >
                {saving ? "Saving…" : editing ? "Save Changes" : "Publish Post"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====== Author Profile modal ====== */}
      {authorOpen && authorForm && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-10 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between rounded-t-2xl bg-temple px-6 py-4">
              <h2 className="font-divine text-lg font-bold text-white">Author Profile</h2>
              <button onClick={() => { setAuthorOpen(false); setAuthorForm(null); }} className="rounded p-1 text-white/70 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
              <p className="rounded-lg bg-[hsl(44,70%,94%)] px-4 py-2.5 text-xs leading-relaxed text-[hsl(20,30%,45%)]">
                This author is shown on every post — the byline under the title, the
                “About the Author” box, and the author data Google reads for SEO.
              </p>

              {/* Avatar preview + upload */}
              <Field label="Profile photo">
                <div className="flex items-center gap-4">
                  <img
                    src={authorForm.image || "/assets/author.jpg"}
                    alt="Author preview"
                    className="h-20 w-20 shrink-0 rounded-full border-[3px] border-[hsl(43,74%,49%)] object-cover shadow-md"
                  />
                  <label className={`flex cursor-pointer items-center gap-2 rounded-lg border border-[hsl(43,60%,70%)] px-4 py-2 text-sm font-semibold text-[hsl(8,50%,35%)] transition hover:bg-[hsl(43,80%,92%)] ${uploadingImg ? "opacity-50" : ""}`}>
                    <Upload className="h-4 w-4" />
                    {uploadingImg ? "Processing…" : "Upload photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingImg}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        setUploadingImg(true);
                        try {
                          const dataUrl = await fileToAvatar(file);
                          setAuthorForm((f) => (f ? { ...f, image: dataUrl } : f));
                        } catch {
                          alert("Could not process that image. Please try another file.");
                        } finally {
                          setUploadingImg(false);
                        }
                      }}
                    />
                  </label>
                </div>
                <input
                  value={authorForm.image.startsWith("data:") ? "" : authorForm.image}
                  onChange={(e) => setAuthorForm({ ...authorForm, image: e.target.value })}
                  className="input-admin mt-2 font-mono text-xs"
                  placeholder="…or paste an image URL / site path (/assets/author.jpg)"
                />
              </Field>

              <Field label="Author name *">
                <input
                  value={authorForm.name}
                  onChange={(e) => setAuthorForm({ ...authorForm, name: e.target.value })}
                  className="input-admin"
                  placeholder="e.g. Rama Kannan"
                />
              </Field>

              <Field label="Role / title">
                <input
                  value={authorForm.role}
                  onChange={(e) => setAuthorForm({ ...authorForm, role: e.target.value })}
                  className="input-admin"
                  placeholder="e.g. Founder & Editor"
                />
              </Field>

              <Field label="Short bio (shown in the About the Author box)">
                <textarea
                  value={authorForm.bio}
                  onChange={(e) => setAuthorForm({ ...authorForm, bio: e.target.value })}
                  rows={4}
                  className="input-admin"
                />
              </Field>

              {authorMut.error && (
                <div className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600">{authorMut.error.message}</div>
              )}
            </div>

            <div className="flex justify-end gap-3 rounded-b-2xl border-t bg-[hsl(44,60%,96%)] px-6 py-4">
              <button onClick={() => { setAuthorOpen(false); setAuthorForm(null); }} className="rounded-lg border px-5 py-2 text-sm font-semibold">
                Cancel
              </button>
              <button
                disabled={!authorForm.name.trim() || authorMut.isPending}
                onClick={() => authorMut.mutate({
                  name: authorForm.name.trim(),
                  role: authorForm.role.trim(),
                  image: authorForm.image,
                  bio: authorForm.bio.trim(),
                })}
                className="rounded-lg bg-[hsl(8,74%,25%)] px-6 py-2 text-sm font-bold text-white transition hover:bg-[hsl(27,96%,45%)] disabled:opacity-50"
              >
                {authorMut.isPending ? "Saving…" : "Save Author Profile"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====== Delete confirm ====== */}
      {deleting && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="font-divine text-lg font-bold text-[hsl(8,74%,22%)]">Delete this post?</h3>
            <p className="mt-2 text-sm text-[hsl(20,30%,45%)]">
              “{deleting.title}” will be permanently removed. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setDeleting(null)} className="rounded-lg border px-5 py-2 text-sm font-semibold">Cancel</button>
              <button
                onClick={() => deleteMut.mutate({ id: deleting.id })}
                disabled={deleteMut.isPending}
                className="rounded-lg bg-red-600 px-5 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMut.isPending ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[hsl(8,50%,35%)]">{label}</span>
      {children}
    </label>
  );
}

/** One detected YouTube video: thumbnail, live title, embeddability check, remove. */
function YoutubeChip({
  id,
  onRemove,
  onUseTitle,
}: {
  id: string;
  onRemove: () => void;
  onUseTitle: (title: string) => void;
}) {
  const { data: meta, isLoading } = trpc.posts.youtubeMeta.useQuery({ id });
  return (
    <div className="flex items-center gap-3 rounded-lg border border-[hsl(43,50%,85%)] bg-[hsl(44,60%,98%)] p-2">
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        className="h-12 w-[86px] shrink-0 rounded object-cover"
      />
      <div className="min-w-0 flex-1">
        {isLoading && <div className="text-xs text-[hsl(20,30%,50%)]">Checking video…</div>}
        {meta?.ok && (
          <>
            <div className="truncate text-xs font-semibold text-[hsl(8,60%,28%)]">{meta.title || id}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px]">
              <span className="flex items-center gap-1 font-semibold text-green-600">
                <BadgeCheck className="h-3 w-3" /> Embeddable
              </span>
              {meta.title && (
                <button
                  type="button"
                  onClick={() => onUseTitle(meta.title)}
                  className="font-semibold text-[hsl(27,96%,42%)] hover:underline"
                >
                  Use as post title
                </button>
              )}
            </div>
          </>
        )}
        {meta && !meta.ok && (
          <>
            <div className="truncate font-mono text-xs font-semibold text-red-600">{id}</div>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] text-red-500">
              <TriangleAlert className="h-3 w-3 shrink-0" /> {meta.reason} — remove it or paste another link
            </div>
          </>
        )}
      </div>
      <button
        type="button"
        onClick={onRemove}
        title="Remove video"
        className="shrink-0 rounded p-1.5 text-[hsl(20,30%,55%)] transition hover:bg-red-50 hover:text-red-500"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
