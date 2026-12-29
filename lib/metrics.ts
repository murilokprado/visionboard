"use client";

import type { CountedEvent } from "./events";

function optedOut(): boolean {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.globalPrivacyControl === true || n.doNotTrack === "1";
}

/** Fire-and-forget anonymous count (see app/api/event). Never throws, never blocks. */
export function countEvent(event: CountedEvent): void {
  try {
    if (typeof navigator === "undefined" || optedOut()) return;
    const body = JSON.stringify(event);
    const blob = new Blob([body], { type: "text/plain" });
    if (navigator.sendBeacon?.("/api/event", blob)) return;
    void fetch("/api/event", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
  } catch {
    // ignore
  }
}
