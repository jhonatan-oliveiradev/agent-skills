"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { oceanBands, oceanPath, OCEAN_DEFAULT_WIDTH, OCEAN_HEIGHT } from "./ocean-waves";

const initialContours = oceanBands.map((_, i) => oceanPath(i, 0));

export function OceanRelief() {
  const scope = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const paths = useRef<Array<SVGPathElement | null>>([]);

  useEffect(() => {
    const node = svg.current;
    if (!node) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let running = false;
    let time = 0;
    let elapsed = 0;
    let width = OCEAN_DEFAULT_WIDTH;

    function draw(t: number) {
      paths.current.forEach((path, i) => path?.setAttribute("d", oceanPath(i, t, width)));
    }

    function fit() {
      const rect = node!.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      // Adapt the SVG geometry to the rendered ratio. Uniform scaling keeps
      // the halftone dots round without slicing the first wave off the top.
      const nextWidth = Math.max(1, Math.round(rect.width * OCEAN_HEIGHT / rect.height));
      if (nextWidth === width) return;
      width = nextWidth;
      node!.setAttribute("viewBox", `0 0 ${width} ${OCEAN_HEIGHT}`);
      draw(motion.matches ? 0 : time);
    }

    function tick(_time: number, deltaMs: number) {
      elapsed += Math.min(deltaMs, 50);
      if (elapsed < 32) return;
      time += elapsed / 1000;
      elapsed = 0;
      draw(time);
    }

    function sync() {
      const play = visible && !document.hidden && !motion.matches;
      if (play === running) return;
      running = play;
      if (play) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    }

    function preference() {
      if (motion.matches) draw(0);
      sync();
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(node);
    const size = new ResizeObserver(fit);
    fit();
    size.observe(node);
    motion.addEventListener("change", preference);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      size.disconnect();
      gsap.ticker.remove(tick);
      motion.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <svg viewBox={`0 0 ${OCEAN_DEFAULT_WIDTH} ${OCEAN_HEIGHT}`} className="ocean-footer__water" ref={svg} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        {oceanBands.map((band, i) => (
          <pattern key={i} id={`${scope}-halftone-${i}`} width={band.pitch} height={band.pitch} patternUnits="userSpaceOnUse" patternTransform={`translate(${i * 1.1} ${i * .8}) rotate(43)`}>
            <circle cx={band.pitch / 2} cy={band.pitch / 2} r={band.radius} fill={band.dot} />
          </pattern>
        ))}
        {initialContours.map((d, i) => (
          <path key={i} d={d} id={`${scope}-wave-${i}`} ref={(node) => { paths.current[i] = node; }} />
        ))}
      </defs>
      {oceanBands.map((band, i) => (
        <g key={i}>
          <use href={`#${scope}-wave-${i}`} fill={band.fill} />
          <use href={`#${scope}-wave-${i}`} fill={`url(#${scope}-halftone-${i})`} />
        </g>
      ))}
    </svg>
  );
}
