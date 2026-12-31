import type Lenis from "lenis";

/** Held scenes need room to breathe: wide, tall enough, and only when motion is welcome. */
export const CINEMA_QUERY = "(min-width: 1000px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
/** The same motion preference where a held scene would not fit. */
export const FLOW_QUERY = "(max-width: 999.98px) and (prefers-reduced-motion: no-preference), (max-height: 639.98px) and (prefers-reduced-motion: no-preference)";

let active: Lenis | undefined;

export function setScroller(lenis: Lenis | undefined) {
  active = lenis;
}

/** Jump without passing through the steps in between. */
export function jumpTo(top: number) {
  if (active) active.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: "instant" });
}
