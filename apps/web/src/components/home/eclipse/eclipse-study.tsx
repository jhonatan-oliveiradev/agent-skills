import Image from "next/image";
import type { CSSProperties } from "react";
import shards from "./shards.json";
import "./eclipse.css";

const moon = { src: "/eclipse/moon.webp", width: 1000, height: 1000, unoptimized: true } as const;

/** Broken moon that the page scroll puts back together. Without script or with reduced motion it stays whole. */
export function EclipseStage() {
  return (
    <div className="eclipse" data-eclipse aria-hidden="true">
      <Image className="eclipse__corona" alt="" src="/eclipse/corona.webp" width={1200} height={1200} unoptimized />
      <span className="eclipse__orbit" />
      <span className="eclipse__orbit eclipse__orbit--outer" />
      <div className="eclipse__body">
        {shards.map(({ x, y, r, cut }) => (
          <Image
            {...moon}
            alt=""
            className="eclipse__shard"
            key={cut}
            style={{ "--x": x, "--y": y, "--r": `${r}deg`, "--d": Math.hypot(x, y).toFixed(2), clipPath: `polygon(${cut})`, transformOrigin: `${50 + x * 48.5}% ${50 + y * 48.5}%` } as CSSProperties}
          />
        ))}
        <Image {...moon} alt="" className="eclipse__whole" />
      </div>
    </div>
  );
}

export function EclipsePhases({ continuous, onDemand }: Readonly<{ continuous: string; onDemand: string }>) {
  return (
    <div className="eclipse-phases">
      <div className="eclipse-phases__strip"><Image alt="" src="/eclipse/phases.webp" width={1700} height={340} unoptimized /></div>
      <div className="eclipse-phases__labels"><span>{continuous}</span><span>{onDemand}</span></div>
    </div>
  );
}
