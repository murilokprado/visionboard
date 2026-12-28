"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Copy,
  FlipHorizontal2,
  ImageUp,
  Lock,
  Shuffle,
  Trash2,
  Unlock,
} from "lucide-react";
import type { ReactNode } from "react";
import { FONT_KEYS, FONTS, fontFamily, type FontKey } from "@/lib/fonts";
import { useT, type TKey } from "@/lib/i18n";
import { useBoard } from "@/lib/store";
import { PALETTES } from "@/lib/ransom";
import { MAX_CAPTION, MAX_TEXT } from "@/lib/sanitize";
import type { FrameStyle, Item, ItemPatch, RansomPalette, TextItem } from "@/lib/types";
import { filesToUploads, pickImageFiles } from "@/lib/upload";

const FRAMES: FrameStyle[] = ["plain", "polaroid", "gold", "tape", "rounded", "shadow", "torn"];
const SWATCHES = ["#1d1b19", "#ffffff", "#8ea7c7", "#2f5fb3", "#e86a9a", "#e0313f", "#f3c74b", "#3e5b1f", "#7b4fb0", "#a6721e"];
const HIGHLIGHTS = [null, "#ffffff", "#fff6d5", "#f6c9d8", "#cfe0f3", "#e5efc6", "#1d1b19"];

function IconBtn({ onClick, title, children, active }: { onClick: () => void; title: string; children: ReactNode; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
        active ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-stone-100"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-6 w-px shrink-0 bg-stone-200" />;
}

function Swatches({ colors, value, onPick, noneLabel }: { colors: (string | null)[]; value: string | null; onPick: (c: string | null) => void; noneLabel?: string }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      {colors.map((c) => (
        <button
          key={c ?? "none"}
          title={c ?? noneLabel}
          onClick={() => onPick(c)}
          className={`h-6 w-6 rounded-full border ${value === c ? "ring-2 ring-pink-400 ring-offset-1" : "border-black/15"}`}
          style={{
            background: c ?? "linear-gradient(135deg,#fff 45%,#e0313f 45%,#e0313f 55%,#fff 55%)",
          }}
        />
      ))}
      {colors[0] !== null && (
        <label className="relative h-6 w-6 cursor-pointer overflow-hidden rounded-full border border-black/15 bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]">
          <input
            type="color"
            value={value ?? "#000000"}
            onChange={(e) => onPick(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      )}
    </div>
  );
}

function TextControls({ item, patch }: { item: TextItem; patch: (p: ItemPatch) => void }) {
  const t = useT();
  const bold = item.fontStyle.includes("bold");
  const italic = item.fontStyle.includes("italic");
  const style = (b: boolean, i: boolean) =>
    patch({ fontStyle: (b && i ? "bold italic" : b ? "bold" : i ? "italic" : "normal") as TextItem["fontStyle"] });

  return (
    <>
      <select
        value={item.font}
        onChange={(e) => patch({ font: e.target.value as FontKey })}
        className="h-9 shrink-0 rounded-lg border border-stone-200 bg-white px-2 text-sm"
        style={{ fontFamily: fontFamily(item.font) }}
        title={t("font")}
      >
        {FONT_KEYS.map((k) => (
          <option key={k} value={k} style={{ fontFamily: FONTS[k].family }}>
            {FONTS[k].label}
          </option>
        ))}
      </select>
      <label className="flex shrink-0 items-center gap-1 text-xs text-stone-500">
        {t("size")}
        <input
          type="number"
          min={8}
          max={400}
          value={Math.round(item.fontSize)}
          onChange={(e) => patch({ fontSize: Math.max(8, Number(e.target.value) || 8) })}
          className="h-9 w-16 rounded-lg border border-stone-200 bg-white px-2 text-sm text-stone-800"
        />
      </label>
      <IconBtn title={t("bold")} active={bold} onClick={() => style(!bold, italic)}>
        <b>B</b>
      </IconBtn>
      <IconBtn title={t("italic")} active={italic} onClick={() => style(bold, !italic)}>
        <i className="font-serif">I</i>
      </IconBtn>
      {(["left", "center", "right"] as const).map((a) => {
        const Icon = a === "left" ? AlignLeft : a === "center" ? AlignCenter : AlignRight;
        return (
          <IconBtn key={a} title={a} active={item.align === a} onClick={() => patch({ align: a })}>
            <Icon size={16} />
          </IconBtn>
        );
      })}
      <label className="flex shrink-0 items-center gap-1 text-xs text-stone-500">
        {t("spacing")}
        <input
          type="range"
          min={-2}
          max={20}
          step={0.5}
          value={item.letterSpacing}
          onChange={(e) => patch({ letterSpacing: Number(e.target.value) })}
          className="w-20 accent-pink-500"
        />
      </label>
      <Divider />
      <span className="shrink-0 text-xs text-stone-500">{t("color")}</span>
      <Swatches colors={SWATCHES} value={item.fill} onPick={(c) => c && patch({ fill: c })} />
      <Divider />
      <span className="shrink-0 text-xs text-stone-500">{t("highlight")}</span>
      <Swatches colors={HIGHLIGHTS} value={item.background} onPick={(c) => patch({ background: c })} noneLabel={t("none")} />
    </>
  );
}

function TypeControls({ item }: { item: Item }) {
  const t = useT();
  const updateItem = useBoard((s) => s.updateItem);
  const addUploads = useBoard((s) => s.addUploads);
  const patch = (p: ItemPatch) => updateItem(item.id, p);

  if (item.type === "photo") {
    return (
      <>
        <span className="shrink-0 text-xs text-stone-500">{t("frame")}</span>
        {FRAMES.map((f) => (
          <IconBtn key={f} title={t(`frame_${f}` as TKey)} active={item.frame === f} onClick={() => patch({ frame: f })}>
            {t(`frame_${f}` as TKey)}
          </IconBtn>
        ))}
        {item.frame === "polaroid" && (
          <input
            value={item.caption}
            maxLength={MAX_CAPTION}
            onChange={(e) => patch({ caption: e.target.value })}
            placeholder={t("caption")}
            className="h-9 w-40 shrink-0 rounded-lg border border-stone-200 bg-white px-2 text-sm"
          />
        )}
        <Divider />
        <IconBtn
          title={t("replacePhoto")}
          onClick={async () => {
            const files = await pickImageFiles(false);
            const [up] = await filesToUploads(files);
            if (!up) return;
            addUploads([up]);
            patch({ src: up.src });
          }}
        >
          <ImageUp size={16} />
          {t("replacePhoto")}
        </IconBtn>
      </>
    );
  }
  if (item.type === "text") return <TextControls item={item} patch={patch} />;
  if (item.type === "ransom") {
    return (
      <>
        <textarea
          value={item.text}
          maxLength={MAX_TEXT}
          rows={Math.min(3, Math.max(1, item.text.split("\n").length))}
          onChange={(e) => patch({ text: e.target.value })}
          className="w-44 shrink-0 resize-none rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-sm leading-snug"
        />
        <label className="flex shrink-0 items-center gap-1 text-xs text-stone-500">
          {t("size")}
          <input
            type="number"
            min={12}
            max={300}
            value={Math.round(item.fontSize)}
            onChange={(e) => patch({ fontSize: Math.max(12, Number(e.target.value) || 12) })}
            className="h-9 w-16 rounded-lg border border-stone-200 bg-white px-2 text-sm text-stone-800"
          />
        </label>
        <IconBtn title={t("shuffle")} onClick={() => patch({ seed: Math.floor(Math.random() * 100000) })}>
          <Shuffle size={16} />
          {t("shuffle")}
        </IconBtn>
        <Divider />
        <span className="shrink-0 text-xs text-stone-500">{t("palette")}</span>
        {(Object.keys(PALETTES) as RansomPalette[]).map((p) => (
          <button
            key={p}
            onClick={() => patch({ palette: p })}
            title={t(`pal_${p}` as TKey)}
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium ${
              (item.palette ?? "classic") === p ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-stone-100"
            }`}
          >
            <span className="flex -space-x-1">
              {PALETTES[p].slice(0, 4).map((sw, i) => (
                <span key={i} className="h-4 w-4 rounded-sm ring-1 ring-black/10" style={{ background: sw.bg ?? sw.fg }} />
              ))}
            </span>
            {t(`pal_${p}` as TKey)}
          </button>
        ))}
      </>
    );
  }
  return null;
}

export function PropertiesBar() {
  const t = useT();
  const selectedIds = useBoard((s) => s.selectedIds);
  const item = useBoard((s) => (s.selectedIds.length === 1 ? s.items.find((i) => i.id === s.selectedIds[0]) : undefined));
  const updateItem = useBoard((s) => s.updateItem);
  const updateItems = useBoard((s) => s.updateItems);
  const items = useBoard((s) => s.items);
  const { removeSelected, duplicateSelected, reorder } = useBoard.getState();

  if (!selectedIds.length) {
    return (
      <div className="flex h-14 shrink-0 items-center justify-center border-t border-stone-200 bg-white/70 px-4 text-center text-xs text-stone-500">
        <span className="hidden md:inline">{t("selectHint")} · {t("shortcuts")}</span>
        <span className="md:hidden">{t("selectHint")}</span>
      </div>
    );
  }

  const selected = items.filter((i) => selectedIds.includes(i.id));
  const allLocked = selected.every((i) => i.locked);
  const opacity = item?.opacity ?? 1;

  return (
    <div className="flex min-h-14 shrink-0 items-center gap-1 overflow-x-auto border-t border-stone-200 bg-white/90 px-3 py-2 backdrop-blur md:flex-wrap">
      {item ? <TypeControls item={item} /> : <span className="shrink-0 px-2 text-xs text-stone-500">{selectedIds.length} {t("selected")}</span>}
      {item && <Divider />}
      <label className="flex shrink-0 items-center gap-1 text-xs text-stone-500">
        {t("opacity")}
        <input
          type="range"
          min={0.1}
          max={1}
          step={0.05}
          value={opacity}
          onChange={(e) => updateItems(selectedIds.map((id) => ({ id, patch: { opacity: Number(e.target.value) } })))}
          className="w-20 accent-pink-500"
        />
      </label>
      <IconBtn title={t("forward")} onClick={() => reorder("forward")}>
        <ArrowUp size={16} />
        <span className="hidden lg:inline">{t("forward")}</span>
      </IconBtn>
      <IconBtn title={t("backward")} onClick={() => reorder("backward")}>
        <ArrowDown size={16} />
        <span className="hidden lg:inline">{t("backward")}</span>
      </IconBtn>
      {item && (item.type === "photo" || item.type === "sticker") && (
        <IconBtn title={t("flip")} onClick={() => updateItem(item.id, { flipX: !item.flipX })}>
          <FlipHorizontal2 size={16} />
        </IconBtn>
      )}
      <IconBtn
        title={allLocked ? t("unlock") : t("lock")}
        active={allLocked}
        onClick={() => updateItems(selectedIds.map((id) => ({ id, patch: { locked: !allLocked } })))}
      >
        {allLocked ? <Lock size={16} /> : <Unlock size={16} />}
      </IconBtn>
      <IconBtn title={t("duplicate")} onClick={duplicateSelected}>
        <Copy size={16} />
      </IconBtn>
      <IconBtn title={t("delete")} onClick={removeSelected}>
        <Trash2 size={16} className="text-red-600" />
      </IconBtn>
    </div>
  );
}
