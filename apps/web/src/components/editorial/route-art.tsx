import Image from "next/image";
import "./route-art.css";

export type RouteFigure = keyof typeof figures;

/** One sculpture per destination, shared by the page heroes and the menu. */
export const figures = {
  glass: { src: "/agent-hero/glass.webp", width: 1000, height: 1475 },
  veil: { src: "/agent-hero/glass-cloth.webp", width: 1000, height: 1475 },
  stone: { src: "/agent-hero/stone.webp", width: 1000, height: 1475 },
  hand: { src: "/agent-thesis/hand-cobalt.webp", width: 653, height: 1053 },
  column: { src: "/images/agent-skill-index/column.webp", width: 562, height: 750 },
  knight: { src: "/images/agent-skill-index/knight.webp", width: 562, height: 750 },
  sphere: { src: "/images/agent-skill-index/sphere.webp", width: 562, height: 750 },
} as const;

/** Full-bleed ground and sculpture behind a page hero. The hero's text takes its colors from `data-ground`. */
export function RouteArt({ figure, ground }: Readonly<{ figure: RouteFigure; ground: "blue" | "cloth" | "stone" | "black" }>) {
  return (
    <div className="route-art" data-figure={figure} data-ground={ground} aria-hidden="true">
      <Image alt="" priority unoptimized {...figures[figure]} />
    </div>
  );
}
