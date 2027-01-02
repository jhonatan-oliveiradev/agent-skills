"use client";

import { useCallback, useSyncExternalStore } from "react";
import { nextRecencyBoundary, resolveRecency, type ReleaseDates } from "@/lib/catalog-recency";

const labels = {
  en: { new: "New", updated: "Updated" },
  "pt-BR": { new: "Novo", updated: "Atualizado" },
} as const;

export function CatalogRecencyBadge({ item, locale }: Readonly<{ item: ReleaseDates; locale: string }>) {
  const { publishedAt, updatedAt, status } = item;
  const getSnapshot = useCallback(() => resolveRecency({ publishedAt, updatedAt, status }, Date.now()), [publishedAt, updatedAt, status]);
  const subscribe = useCallback((notify: () => void) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function refresh() {
      if (timer !== undefined) clearTimeout(timer);
      notify();
      const now = Date.now();
      const boundary = nextRecencyBoundary({ publishedAt, updatedAt, status }, now);
      if (boundary !== undefined) timer = setTimeout(refresh, Math.min(boundary - now, 2_147_483_647));
    }
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [publishedAt, updatedAt, status]);
  const kind = useSyncExternalStore(subscribe, getSnapshot, () => null);
  if (!kind) return null;
  return <><span className="catalog-recency-badge" data-recency={kind}>{labels[locale === "pt-BR" ? "pt-BR" : "en"][kind]}</span>{" "}</>;
}
