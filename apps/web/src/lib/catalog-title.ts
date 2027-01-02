import type { CSSProperties } from "react";

/** Conservative em width of the longest unbreakable word in Instrument Sans.
 * The container cap keeps whole words intact without shrinking short titles. */
export function catalogTitleStyle(title: string): CSSProperties {
  const longest = Math.max(1, ...title.trim().split(/\s+/).map(word => Array.from(word).length));
  return { "--catalog-title-fit": Math.max(1, longest * 0.78) } as CSSProperties;
}
