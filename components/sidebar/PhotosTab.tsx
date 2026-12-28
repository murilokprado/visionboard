"use client";

import { ImagePlus, Plus, X } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { useBoard } from "@/lib/store";
import { filesToUploads, pickImageFiles } from "@/lib/upload";
import { Draggable } from "./Draggable";
import { PhotoSearch } from "./PhotoSearch";

export function PhotosTab() {
  const t = useT();
  const uploads = useBoard((s) => s.uploads);
  const addUploads = useBoard((s) => s.addUploads);
  const removeUpload = useBoard((s) => s.removeUpload);
  const [busy, setBusy] = useState(false);

  const upload = async () => {
    const files = await pickImageFiles(true);
    if (!files.length) return;
    setBusy(true);
    try {
      addUploads(await filesToUploads(files));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <button
        onClick={upload}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-stone-700 disabled:opacity-60"
      >
        <ImagePlus size={18} />
        {busy ? "…" : t("upload")}
      </button>
      <p className="text-xs leading-relaxed text-stone-500">{t("uploadHint")}</p>

      <Draggable
        payload={{ kind: "placeholder" }}
        className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-stone-300 bg-white/60 px-3 py-2.5 text-left text-sm text-stone-600"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-100">
          <Plus size={18} />
        </span>
        {t("addSlot")}
      </Draggable>

      {uploads.length === 0 ? (
        <p className="rounded-xl bg-white/60 p-4 text-center text-sm text-stone-500">{t("noUploads")}</p>
      ) : (
        <div className="grid grid-cols-3 gap-2 md:grid-cols-2">
          {uploads.map((u) => (
            <div key={u.id} className="group relative">
              <Draggable payload={{ kind: "upload", uploadId: u.id }} className="block w-full overflow-hidden rounded-lg bg-white shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u.src} alt="" className="aspect-square w-full object-cover" draggable={false} />
              </Draggable>
              <button
                aria-label={t("remove")}
                title={t("remove")}
                onClick={() => removeUpload(u.id)}
                className="absolute right-1 top-1 hidden rounded-full bg-black/60 p-1 text-white group-hover:block"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
      <PhotoSearch />
    </div>
  );
}
