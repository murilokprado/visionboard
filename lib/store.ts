"use client";

import { create } from "zustand";
import { get as idbGet, set as idbSet } from "idb-keyval";
import { BACKGROUNDS, FORMATS, type BackgroundKey, type FormatKey } from "./formats";
import { isOwnKey, sanitizeItems, sanitizeUploads } from "./sanitize";
import { TEMPLATE_IDS, type TemplateId } from "./templates";
import { uid, type Item, type ItemPatch, type Upload } from "./types";

interface Snapshot {
  items: Item[];
  background: BackgroundKey;
  format: FormatKey;
  /** which template the board started from, so it can be re-laid out for another format */
  templateId: TemplateId | null;
}

interface BoardState extends Snapshot {
  uploads: Upload[];
  selectedIds: string[];
  editingId: string | null;
  showGrid: boolean;
  hydrated: boolean;
  fontsVersion: number;
  past: Snapshot[];
  future: Snapshot[];

  addItem: (item: Item) => void;
  addItems: (items: Item[]) => void;
  updateItem: (id: string, patch: ItemPatch, history?: boolean) => void;
  updateItems: (patches: { id: string; patch: ItemPatch }[]) => void;
  removeSelected: () => void;
  duplicateSelected: () => void;
  reorder: (dir: "forward" | "backward") => void;
  select: (id: string | null, additive?: boolean) => void;
  setEditing: (id: string | null) => void;
  setBackground: (bg: BackgroundKey) => void;
  setFormat: (f: FormatKey) => void;
  toggleGrid: () => void;
  replaceItems: (items: Item[]) => void;
  applyTemplate: (items: Item[], background: BackgroundKey, templateId: TemplateId) => void;
  /** switch format and replace the items in one undo step (template re-layout) */
  applyLayout: (format: FormatKey, items: Item[]) => void;
  galleryOpen: boolean;
  setGalleryOpen: (open: boolean) => void;
  undo: () => void;
  redo: () => void;
  addUploads: (u: Upload[]) => void;
  removeUpload: (id: string) => void;
  bumpFonts: () => void;
  hydrate: (data: Partial<PersistedState>) => void;
}

const HISTORY_LIMIT = 80;
const COALESCE_MS = 350;
let lastPush = 0;

function snapshot(s: Snapshot): Snapshot {
  return { items: s.items, background: s.background, format: s.format, templateId: s.templateId };
}

/** Returns history fields for a mutation. Rapid successive changes collapse into one undo step. */
function historyFor(s: BoardState): Pick<BoardState, "past" | "future"> {
  const now = Date.now();
  if (now - lastPush < COALESCE_MS && s.past.length > 0) {
    lastPush = now;
    return { past: s.past, future: [] };
  }
  lastPush = now;
  return { past: [...s.past, snapshot(s)].slice(-HISTORY_LIMIT), future: [] };
}

export const useBoard = create<BoardState>((set) => ({
  items: [],
  background: "paper",
  format: "landscape",
  templateId: null,
  uploads: [],
  selectedIds: [],
  editingId: null,
  showGrid: false,
  hydrated: false,
  fontsVersion: 0,
  past: [],
  future: [],

  addItem: (item) =>
    set((s) => ({ ...historyFor(s), items: [...s.items, item], selectedIds: [item.id] })),

  addItems: (items) =>
    set((s) => ({
      ...historyFor(s),
      items: [...s.items, ...items],
      selectedIds: items.map((i) => i.id),
    })),

  updateItem: (id, patch, history = true) =>
    set((s) => ({
      ...(history ? historyFor(s) : {}),
      items: s.items.map((it) => (it.id === id ? ({ ...it, ...patch } as Item) : it)),
    })),

  updateItems: (patches) =>
    set((s) => {
      const map = new Map(patches.map((p) => [p.id, p.patch]));
      return {
        ...historyFor(s),
        items: s.items.map((it) => (map.has(it.id) ? ({ ...it, ...map.get(it.id) } as Item) : it)),
      };
    }),

  removeSelected: () =>
    set((s) => {
      if (!s.selectedIds.length) return {};
      const sel = new Set(s.selectedIds);
      return { ...historyFor(s), items: s.items.filter((i) => !sel.has(i.id)), selectedIds: [] };
    }),

  duplicateSelected: () =>
    set((s) => {
      if (!s.selectedIds.length) return {};
      const sel = new Set(s.selectedIds);
      const copies = s.items
        .filter((i) => sel.has(i.id))
        .map((i) => ({ ...i, id: uid(), x: i.x + 30, y: i.y + 30, locked: false }));
      return {
        ...historyFor(s),
        items: [...s.items, ...copies],
        selectedIds: copies.map((c) => c.id),
      };
    }),

  reorder: (dir) =>
    set((s) => {
      if (!s.selectedIds.length) return {};
      const sel = new Set(s.selectedIds);
      const items = [...s.items];
      if (dir === "forward") {
        for (let i = items.length - 2; i >= 0; i--) {
          if (sel.has(items[i].id) && !sel.has(items[i + 1].id)) {
            [items[i], items[i + 1]] = [items[i + 1], items[i]];
          }
        }
      } else {
        for (let i = 1; i < items.length; i++) {
          if (sel.has(items[i].id) && !sel.has(items[i - 1].id)) {
            [items[i], items[i - 1]] = [items[i - 1], items[i]];
          }
        }
      }
      return { ...historyFor(s), items };
    }),

  select: (id, additive = false) =>
    set((s) => {
      if (id === null) return { selectedIds: [] };
      if (additive) {
        return {
          selectedIds: s.selectedIds.includes(id)
            ? s.selectedIds.filter((x) => x !== id)
            : [...s.selectedIds, id],
        };
      }
      // keep a multi-selection when clicking one of its members (so it can be dragged together)
      if (s.selectedIds.includes(id)) return {};
      return { selectedIds: [id] };
    }),

  setEditing: (editingId) => set({ editingId }),

  setBackground: (background) => set((s) => ({ ...historyFor(s), background })),

  setFormat: (format) =>
    set((s) => {
      if (format === s.format) return {};
      // keep items in proportion when the board changes shape
      const from = FORMATS[s.format];
      const to = FORMATS[format];
      const sx = to.w / from.w;
      const sy = to.h / from.h;
      const k = Math.min(sx, sy);
      const items = s.items.map((it) => ({
        ...it,
        x: it.x * sx,
        y: it.y * sy,
        scaleX: it.scaleX * k,
        scaleY: it.scaleY * k,
      }));
      return { ...historyFor(s), format, items };
    }),

  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),

  replaceItems: (items) =>
    set((s) => ({ ...historyFor(s), items, selectedIds: [], ...(items.length === 0 ? { templateId: null } : {}) })),

  applyTemplate: (items, background, templateId) => {
    lastPush = 0; // always its own undo step
    set((s) => ({ ...historyFor(s), items, background, templateId, selectedIds: [], editingId: null }));
  },

  applyLayout: (format, items) => {
    lastPush = 0;
    set((s) => ({ ...historyFor(s), format, items, selectedIds: [], editingId: null }));
  },

  galleryOpen: false,
  setGalleryOpen: (galleryOpen) => set({ galleryOpen }),

  undo: () =>
    set((s) => {
      const prev = s.past[s.past.length - 1];
      if (!prev) return {};
      lastPush = 0;
      return {
        ...prev,
        past: s.past.slice(0, -1),
        future: [snapshot(s), ...s.future].slice(0, HISTORY_LIMIT),
        selectedIds: [],
        editingId: null,
      };
    }),

  redo: () =>
    set((s) => {
      const next = s.future[0];
      if (!next) return {};
      lastPush = 0;
      return {
        ...next,
        past: [...s.past, snapshot(s)],
        future: s.future.slice(1),
        selectedIds: [],
        editingId: null,
      };
    }),

  addUploads: (u) => set((s) => ({ uploads: [...u, ...s.uploads] })),
  removeUpload: (id) => set((s) => ({ uploads: s.uploads.filter((u) => u.id !== id) })),

  bumpFonts: () => set((s) => ({ fontsVersion: s.fontsVersion + 1 })),

  hydrate: (data) =>
    set(() => ({
      // the saved board is untrusted input: validate every field
      items: sanitizeItems(data.items),
      background: isOwnKey(BACKGROUNDS, data.background) ? data.background : "paper",
      format: isOwnKey(FORMATS, data.format) ? data.format : "landscape",
      templateId: (TEMPLATE_IDS as readonly unknown[]).includes(data.templateId) ? (data.templateId as TemplateId) : null,
      uploads: sanitizeUploads(data.uploads),
      hydrated: true,
    })),
}));

// ---------- persistence (IndexedDB) ----------

interface PersistedState {
  v: 1;
  items: Item[];
  background: BackgroundKey;
  format: FormatKey;
  templateId?: TemplateId | null;
  uploads: Upload[];
}

const DB_KEY = "visionboard-2027";

export async function loadPersisted(): Promise<Partial<PersistedState> | null> {
  try {
    const data = (await idbGet(DB_KEY)) as PersistedState | undefined;
    return data ?? null;
  } catch {
    return null;
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

export function startAutosave(): () => void {
  return useBoard.subscribe((s, prev) => {
    if (!s.hydrated) return;
    if (
      s.items === prev.items &&
      s.uploads === prev.uploads &&
      s.background === prev.background &&
      s.format === prev.format &&
      s.templateId === prev.templateId
    )
      return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const data: PersistedState = {
        v: 1,
        items: s.items,
        background: s.background,
        format: s.format,
        templateId: s.templateId,
        uploads: s.uploads,
      };
      idbSet(DB_KEY, data).catch((err) => console.warn("Autosave failed", err));
    }, 400);
  });
}
