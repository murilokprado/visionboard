"use client";

import { AlertTriangle, HelpCircle } from "lucide-react";
import { useEffect, useRef } from "react";
import { settleConfirm, useConfirm } from "@/lib/confirm";
import { fontFamily } from "@/lib/fonts";

export function ConfirmDialog() {
  const req = useConfirm((s) => s.request);
  const cardRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!req) return;
    const previous = document.activeElement as HTMLElement | null;
    (cancelRef.current ?? cardRef.current?.querySelector<HTMLElement>("button"))?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        settleConfirm(false);
      } else if (e.key === "Tab") {
        // keep focus inside the dialog
        const nodes = cardRef.current?.querySelectorAll<HTMLElement>("button");
        if (!nodes?.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    // capture phase so the gallery's own Esc handler doesn't also close it
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      previous?.focus?.();
    };
  }, [req]);

  if (!req) return null;
  const danger = req.tone === "danger";
  const Icon = danger ? AlertTriangle : HelpCircle;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && settleConfirm(false)}
    >
      <div
        ref={cardRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby={req.message ? "confirm-message" : undefined}
        className="w-full max-w-sm rounded-2xl bg-[#faf7f2] p-6 shadow-2xl ring-1 ring-stone-200"
      >
        <div className="flex items-start gap-4">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              danger ? "bg-pink-100 text-pink-600" : "bg-stone-200 text-stone-700"
            }`}
          >
            <Icon size={22} />
          </span>
          <div className="min-w-0">
            <h2 id="confirm-title" className="text-xl leading-tight text-stone-900" style={{ fontFamily: fontFamily("abril") }}>
              {req.title}
            </h2>
            {req.message && (
              <p id="confirm-message" className="mt-2 text-sm leading-relaxed text-stone-600">
                {req.message}
              </p>
            )}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          {req.cancelLabel && (
            <button
              ref={cancelRef}
              onClick={() => settleConfirm(false)}
              className="rounded-lg px-4 py-2 text-sm font-semibold text-stone-700 ring-1 ring-stone-300 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              {req.cancelLabel}
            </button>
          )}
          <button
            onClick={() => settleConfirm(true)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2 ${
              danger ? "bg-pink-600 hover:bg-pink-700" : "bg-stone-900 hover:bg-stone-700"
            }`}
          >
            {req.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
