"use client";

import { Loader2, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { addPayload } from "@/lib/actions";
import { useLang, useT } from "@/lib/i18n";
import { DRAG_MIME, type DragPayload } from "@/lib/types";

interface Photo {
  id: number;
  w: number;
  h: number;
  thumb: string;
  alt: string;
  photographer: string;
  photographerUrl: string;
  pexelsUrl: string;
}

type Status = "idle" | "loading" | "done" | "error";

export function PhotoSearch() {
  const t = useT();
  const lang = useLang((s) => s.lang);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [adding, setAdding] = useState<number | null>(null);
  const reqId = useRef(0);

  useEffect(() => {
    fetch("/api/photos/status")
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d: { enabled?: boolean }) => setEnabled(d.enabled === true))
      .catch(() => setEnabled(false));
  }, []);

  const run = async (q: string, p: number) => {
    const clean = q.trim().slice(0, 60);
    if (!clean) return;
    const id = ++reqId.current;
    setStatus("loading");
    try {
      const params = new URLSearchParams({ q: clean, page: String(p), lang });
      const res = await fetch(`/api/photos/search?${params}`);
      if (id !== reqId.current) return;
      if (res.status === 503) return setEnabled(false);
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { photos: Photo[]; hasMore: boolean };
      if (id !== reqId.current) return;
      setPhotos((prev) => (p === 1 ? data.photos : [...prev, ...data.photos]));
      setHasMore(data.hasMore);
      setPage(p);
      setActive(clean);
      setStatus("done");
    } catch {
      if (id === reqId.current) setStatus("error");
    }
  };

  const add = (photo: Photo) => {
    setAdding(photo.id);
    addPayload({ kind: "pexels", id: photo.id });
    // the import runs in the background; clear the spinner shortly after
    window.setTimeout(() => setAdding((a) => (a === photo.id ? null : a)), 1500);
  };

  if (!enabled) return null;

  return (
    <section className="space-y-2.5 rounded-xl bg-white/50 p-3 ring-1 ring-stone-200">
      <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">{t("searchPhotos")}</h3>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          void run(query, 1);
        }}
        className="flex gap-1.5"
      >
        <input
          type="search"
          value={query}
          maxLength={60}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPhotos")}
          className="min-w-0 flex-1 rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-stone-200 outline-none focus:ring-2 focus:ring-pink-300"
        />
        <button
          type="submit"
          aria-label={t("searchGo")}
          className="rounded-lg bg-stone-900 px-3 text-white hover:bg-stone-700"
        >
          <Search size={16} />
        </button>
      </form>

      <div className="flex flex-wrap gap-1">
        {t("quickPicks")
          .split(",")
          .map((w) => (
            <button
              key={w}
              onClick={() => {
                setQuery(w);
                void run(w, 1);
              }}
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${
                active === w ? "bg-stone-900 text-white ring-stone-900" : "bg-white text-stone-600 ring-stone-200 hover:bg-stone-50"
              }`}
            >
              {w}
            </button>
          ))}
      </div>

      {status === "error" && <p className="text-xs text-pink-700">{t("searchError")}</p>}
      {status === "done" && photos.length === 0 && <p className="text-xs text-stone-500">{t("searchEmpty")}</p>}

      {photos.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-1.5 md:grid-cols-2">
            {photos.map((p) => {
              const payload: DragPayload = { kind: "pexels", id: p.id };
              return (
                <button
                  key={p.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
                    e.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() => add(p)}
                  title={`${t("photoBy")} ${p.photographer}`}
                  aria-label={`${p.alt || t("searchPhotos")} (${t("photoBy")} ${p.photographer})`}
                  className="group relative block aspect-square cursor-grab overflow-hidden rounded-lg bg-stone-100 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 active:cursor-grabbing"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.thumb}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1 pt-4 text-left text-[10px] text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    {p.photographer}
                  </span>
                  {adding === p.id && (
                    <span className="absolute inset-0 flex items-center justify-center bg-white/60" aria-label={t("addingPhoto")}>
                      <Loader2 size={20} className="animate-spin text-stone-700" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {hasMore && (
            <button
              onClick={() => void run(active, page + 1)}
              disabled={status === "loading"}
              className="w-full rounded-lg bg-white py-1.5 text-xs font-semibold text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 disabled:opacity-60"
            >
              {t("loadMore")}
            </button>
          )}
        </>
      )}
      {status === "loading" && (
        <div className="flex justify-center py-2 text-stone-500">
          <Loader2 size={18} className="animate-spin" />
        </div>
      )}

      <p className="text-[11px] text-stone-500">
        {t("photosBy")}{" "}
        <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-stone-800">
          Pexels
        </a>
      </p>
    </section>
  );
}
