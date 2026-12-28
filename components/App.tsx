"use client";

import { useEffect } from "react";
import { loadAllFonts } from "@/lib/fonts";
import { useLang } from "@/lib/i18n";
import { loadPersisted, startAutosave, useBoard } from "@/lib/store";
import Board from "./Board";
import { Header } from "./Header";
import { PropertiesBar } from "./PropertiesBar";
import { Sidebar } from "./Sidebar";
import { TemplateGallery } from "./TemplateGallery";
import { ConfirmDialog } from "./ConfirmDialog";
import { useConfirm } from "@/lib/confirm";

const GALLERY_SEEN_KEY = "vb-gallery-seen";

/** Open the template gallery once, on the first visit with an empty board. */
function maybeOpenGalleryOnFirstVisit() {
  try {
    if (window.localStorage.getItem(GALLERY_SEEN_KEY)) return;
    window.localStorage.setItem(GALLERY_SEEN_KEY, "1");
  } catch {
    return;
  }
  if (useBoard.getState().items.length === 0) useBoard.getState().setGalleryOpen(true);
}

function isTyping(el: EventTarget | null) {
  const node = el as HTMLElement | null;
  return !!node && (node.tagName === "INPUT" || node.tagName === "TEXTAREA" || node.tagName === "SELECT" || node.isContentEditable);
}

export default function App() {
  const hydrated = useBoard((s) => s.hydrated);

  useEffect(() => {
    document.documentElement.lang = useLang.getState().lang === "pt" ? "pt-BR" : "en";
    let stop: (() => void) | undefined;
    loadPersisted().then((data) => {
      useBoard.getState().hydrate(data ?? {});
      // first visit on a phone: start in the story format, where templates have a vertical design
      if (!data && window.matchMedia("(max-width: 767px)").matches) {
        useBoard.setState({ format: "phone" });
      }
      stop = startAutosave();
      maybeOpenGalleryOnFirstVisit();
    });
    loadAllFonts().then(() => useBoard.getState().bumpFonts());
    return () => stop?.();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      const s = useBoard.getState();
      if (s.galleryOpen || useConfirm.getState().request) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) s.redo();
        else s.undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        s.redo();
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        s.duplicateSelected();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (s.selectedIds.length) {
          e.preventDefault();
          s.removeSelected();
        }
      } else if (e.key === "Escape") {
        s.select(null);
      } else if (e.key.startsWith("Arrow") && s.selectedIds.length) {
        e.preventDefault();
        const d = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -d : e.key === "ArrowRight" ? d : 0;
        const dy = e.key === "ArrowUp" ? -d : e.key === "ArrowDown" ? d : 0;
        s.updateItems(
          s.items
            .filter((i) => s.selectedIds.includes(i.id) && !i.locked)
            .map((i) => ({ id: i.id, patch: { x: i.x + dx, y: i.y + dy } })),
        );
      } else if (e.key === "Enter" && s.selectedIds.length === 1) {
        const it = s.items.find((i) => i.id === s.selectedIds[0]);
        if (it && (it.type === "text" || it.type === "ransom")) {
          e.preventDefault();
          s.setEditing(it.id);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#e9e3d9] text-stone-900">
      <Header />
      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <Sidebar />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          {hydrated ? <Board /> : <div className="flex-1" />}
          <PropertiesBar />
        </main>
      </div>
      <TemplateGallery />
      <ConfirmDialog />
    </div>
  );
}
