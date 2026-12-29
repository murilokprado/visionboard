"use client";

import { switchFormat } from "./actions";
import { confirmDialog } from "./confirm";
import type { TKey } from "./i18n";
import { countEvent } from "./metrics";
import { downloadBlob, renderBoardBlob } from "./stage";
import { useBoard } from "./store";

const STORY_FILE = "vision-board-2027-story.png";

function canShareFile(file: File) {
  return typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
}

/** Opens the system share sheet with only the image: adding text makes some apps (Instagram) hide the Story option. */
async function shareFile(file: File): Promise<"shared" | "cancelled" | "needs-tap" | "failed"> {
  try {
    await navigator.share({ files: [file] });
    return "shared";
  } catch (e) {
    const name = e instanceof DOMException ? e.name : "";
    if (name === "AbortError") return "cancelled";
    // iOS only allows share() right after a tap; rendering may have taken too long
    if (name === "NotAllowedError") return "needs-tap";
    return "failed";
  }
}

/**
 * "Share to Stories": websites can't post into Instagram directly (Instagram's Stories
 * deep link is only for registered native apps), so we hand the image to the phone's
 * share sheet, where Instagram → Story is offered. On computers we download instead.
 */
export async function shareToStories(t: (k: TKey) => string): Promise<void> {
  if (useBoard.getState().format !== "phone") {
    const toStory = await confirmDialog({
      title: t("shareNotStoryTitle"),
      message: t("shareNotStoryMessage"),
      confirmLabel: t("shareSwitch"),
      cancelLabel: t("shareAsIs"),
    });
    if (toStory) {
      await switchFormat("phone", t);
      return; // let them look at the story layout before posting
    }
  }

  const blob = await renderBoardBlob();
  if (!blob) return;
  const file = new File([blob], STORY_FILE, { type: "image/png" });

  if (!canShareFile(file)) {
    downloadBlob(blob, STORY_FILE);
    await confirmDialog({ title: t("shareDesktopTitle"), message: t("shareDesktopMessage"), confirmLabel: "OK" });
    return;
  }

  let result = await shareFile(file);
  if (result === "needs-tap") {
    const ok = await confirmDialog({
      title: t("shareReadyTitle"),
      message: t("shareReadyMessage"),
      confirmLabel: t("shareNow"),
      cancelLabel: t("cancel"),
    });
    if (!ok) return;
    result = await shareFile(file);
  }
  if (result === "shared") countEvent({ name: "share_story", format: useBoard.getState().format });
  if (result === "failed") {
    downloadBlob(blob, STORY_FILE);
    await confirmDialog({ title: t("shareFailedTitle"), message: t("shareFailedMessage"), confirmLabel: "OK" });
  }
}
