export type CatalogRecency = "new" | "updated";
export type ReleaseDates = Readonly<{
  publishedAt?: string;
  updatedAt?: string;
  status?: string;
}>;

const DAY = 24 * 60 * 60 * 1000;

function parseDate(value: string | undefined): number | null {
  if (!value) return null;
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (!dateOnly && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)) return null;
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return null;
  const canonical = new Date(time).toISOString();
  return (dateOnly ? canonical.slice(0, 10) : canonical.replace(".000Z", "Z")) === value ? time : null;
}

export function resolveRecency(item: ReleaseDates, now: number): CatalogRecency | null {
  if (item.status === "planned") return null;
  const published = parseDate(item.publishedAt);
  const updated = parseDate(item.updatedAt);
  if (published !== null && published > now) return null;
  if (published !== null && now < published + 14 * DAY) return "new";
  if (updated !== null && (published === null || updated > published) && updated <= now && now < updated + 7 * DAY) return "updated";
  return null;
}

/** Next real boundary, including a future date on an already-open page. */
export function nextRecencyBoundary(item: ReleaseDates, now: number): number | undefined {
  if (item.status === "planned") return undefined;
  const publication = parseDate(item.publishedAt);
  const update = parseDate(item.updatedAt);
  const candidates = [
    ...(publication === null ? [] : [publication, publication + 14 * DAY]),
    ...(update === null ? [] : [update, update + 7 * DAY]),
  ].filter((time) => time > now);
  return candidates.length ? Math.min(...candidates) : undefined;
}
