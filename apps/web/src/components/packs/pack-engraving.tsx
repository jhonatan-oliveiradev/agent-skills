import Image from "next/image";
import "./pack-engraving.css";

const illustratedPacks = new Set(["social-content-studio", "cinematic-video-studio"]);
const plates = ["back", "mid", "front"] as const;

export function hasPackEngraving(slug: string): boolean {
  return illustratedPacks.has(slug);
}

export function PackEngraving({ slug, placement }: Readonly<{ slug: string; placement: "hero" | "catalog" }>) {
  if (!hasPackEngraving(slug)) return null;

  const scene = (
    <div className={`pack-engraving pack-engraving--${placement}`} data-pack-art={slug} aria-hidden="true">
      <div className="pack-engraving__stage">
        {plates.map((plate) => (
          <Image
            key={plate}
            className="pack-engraving__plate"
            data-depth={plate}
            src={`/pack-engraving/${slug}/${plate}.svg`}
            alt=""
            width={900}
            height={600}
            unoptimized
            loading={placement === "catalog" ? "lazy" : "eager"}
            draggable={false}
          />
        ))}
      </div>
    </div>
  );

  return placement === "hero" ? (
    <div className="route-art" data-figure="pack-engraving" data-ground="black" aria-hidden="true">
      {scene}
    </div>
  ) : scene;
}
