import type { FormatKey } from "./formats";
import type { TemplateId } from "./templates";

/** Shared allowlist for the anonymous usage counter (client + /api/event). */
export const EVENT_TEMPLATE_IDS = ["teen", "woman", "man", "mindful", "bold", "neutral"] as const satisfies readonly TemplateId[];
export const EVENT_FORMATS = ["landscape", "desktop", "phone", "square"] as const satisfies readonly FormatKey[];

export type CountedEvent =
  | { name: "download"; format: FormatKey }
  | { name: "share_story"; format: FormatKey }
  | { name: "template"; id: TemplateId; format: FormatKey };

const isOneOf = <T extends string>(list: readonly T[], v: unknown): v is T => typeof v === "string" && (list as readonly string[]).includes(v);

/** Validate an untrusted payload; returns the counter fields to increment, or null. */
export function parseEvent(raw: unknown): string[] | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const keys = Object.keys(o);
  if (!isOneOf(EVENT_FORMATS, o.format)) return null;
  if ((o.name === "download" || o.name === "share_story") && keys.length === 2) {
    return [o.name, `${o.name}:${o.format}`];
  }
  if (o.name === "template" && keys.length === 3 && isOneOf(EVENT_TEMPLATE_IDS, o.id)) {
    return ["template", `template:${o.id}`, `template:${o.format}`];
  }
  return null;
}
