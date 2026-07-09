import { media } from "@wix/sdk";

/**
 * Resolve any Wix media value (a `wix:image://` id, a `{ url }` object, or an
 * already-absolute https URL) to a usable <img src>. Never hand-build a
 * static.wixstatic.com URL. Returns "" when there is nothing to show.
 */
export function imgSrc(value: unknown, w = 800, h = 600): string {
  if (!value) return "";
  const v: any =
    typeof value === "object"
      ? (value as any).image ?? (value as any).url ?? value
      : value;
  if (!v) return "";
  if (typeof v === "string") {
    if (v.startsWith("wix:image://")) return media.getScaledToFillImageUrl(v, w, h, {});
    return v; // absolute https URL passes through
  }
  return v.url ?? "";
}

/** Format a money amount (string or number) using its currency code. */
export function money(amount: string | number | null | undefined, currency = "USD"): string {
  const n = typeof amount === "string" ? parseFloat(amount) : amount ?? 0;
  if (isNaN(n as number)) return "";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    }).format(n as number);
  } catch {
    return `$${n}`;
  }
}
