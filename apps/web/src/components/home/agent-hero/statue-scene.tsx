"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { lensAlpha } from "./lens";
import ParticleRays from "./particle-rays";

export function StatueScene({ materialLabel }: { materialLabel: string }) {
  const scene = useRef<HTMLDivElement>(null);
  const sculpture = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [glass, setGlass] = useState(false);

  useEffect(() => {
    const surface = scene.current;
    const art = sculpture.current;
    const overlay = canvas.current;
    if (!surface || !art || !overlay) return;
    const hover = window.matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!hover.matches || glass) return;

    const ctx = overlay.getContext("2d");
    const buffer = document.createElement("canvas");
    const fragment = buffer.getContext("2d");
    const mask = document.createElement("canvas");
    const maskCtx = mask.getContext("2d");
    if (!ctx || !fragment || !maskCtx) return;

    const solid = new window.Image();
    const transparent = new window.Image();
    let running = 0;
    let paintWidth = 0;
    let paintHeight = 0;
    let latest: {x: number; y: number} | null = null;
    let point = { x: 0, y: 0 };
    let radius = 0;
    let inside = false;
    let assetsReady = false;
    const schedule = () => {
      if (!running && assetsReady) running = requestAnimationFrame(draw);
    };
    const clear = () => {
      overlay.removeAttribute("data-active");
      inside = false;
      latest = null;
      radius = 0;
      cancelAnimationFrame(running);
      running = 0;
    };

    function draw() {
      running = 0;
      if (!hover.matches || !latest) return clear();
      const rect = art!.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return clear();
      const scale = Math.min(devicePixelRatio, 1.5);
      const width = Math.round(rect.width * scale);
      const height = Math.round(rect.height * scale);
      if (!width || !height) return clear();
      if (paintWidth !== width || paintHeight !== height) {
        overlay!.width = paintWidth = width;
        overlay!.height = paintHeight = height;
      }
      const target = {x:(latest.x - rect.left) * scale, y:(latest.y - rect.top) * scale};
      if (radius < .5 && inside) point = target;
      const targetRadius = inside ? Math.min(Math.max(rect.width * .22, 60), 146) * scale : 0;
      point.x += (target.x - point.x) * .25;
      point.y += (target.y - point.y) * .25;
      radius += (targetRadius - radius) * .23;
      if (!inside && radius < .65) return clear();

      const side = Math.ceil(radius * 2) + 2;
      const left = Math.round(point.x - side / 2);
      const top = Math.round(point.y - side / 2);
      if (buffer.width !== side) { buffer.width = side; buffer.height = side; mask.width = side; mask.height = side; }
      const pixels = maskCtx!.createImageData(side, side);
      for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
        const sx = x + left;
        const sy = y + top;
        pixels.data[4 * (y * side + x) + 3] = lensAlpha(sx - point.x, sy - point.y, sx / scale, sy / scale, radius);
      }
      maskCtx!.putImageData(pixels, 0, 0);
      ctx!.globalCompositeOperation = "copy";
      ctx!.drawImage(solid, 0, 0, width, height);
      ctx!.globalCompositeOperation = "destination-out";
      ctx!.drawImage(mask, left, top);
      fragment!.globalCompositeOperation = "copy";
      fragment!.drawImage(transparent, -left, -top, width, height);
      fragment!.globalCompositeOperation = "destination-in";
      fragment!.drawImage(mask, 0, 0);
      ctx!.globalCompositeOperation = "source-over";
      ctx!.drawImage(buffer, left, top);
      overlay!.dataset.active = "true";
      if (Math.abs(radius - targetRadius) > .55 || Math.hypot(point.x - target.x, point.y - target.y) > .55) schedule();
    }

    const move = (event: PointerEvent) => {
      if (!hover.matches || event.pointerType === "touch") return;
      const r = art.getBoundingClientRect();
      // Past the first frame the scroll owns the material.
      inside = window.scrollY < 24 && event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
      if (inside) latest = { x: event.clientX, y: event.clientY };
      if (inside || radius > 0) schedule();
    };
    const leave = () => { inside = false; if (radius > 0) schedule(); };
    const events = new AbortController();
    const opts = { passive: true, signal: events.signal };
    solid.src = "/agent-hero/stone.webp";
    transparent.src = "/agent-hero/glass-cloth.webp";
    void Promise.all([solid.decode(), transparent.decode()]).then(() => {
      if (events.signal.aborted) return;
      assetsReady = true;
      if (inside) schedule();
    }).catch(clear);
    surface.addEventListener("pointermove", move, opts);
    surface.addEventListener("pointerleave", leave, opts);
    window.addEventListener("scroll", clear, opts);
    window.addEventListener("resize", clear, opts);
    hover.addEventListener("change", clear, opts);
    return () => { events.abort(); clear(); };
  }, [glass]);

  return (
    <>
      <div className="sg-hero__light" aria-hidden="true">
        <ParticleRays className="sg-hero__rays" color="#86e69a" particleColor="#a1caff" intensity={.9} spread={1.77} length={1.34} particleCount={6200} particleSize={1.13} rippleStrength={0} sparkle={0} speed={0.92} />
      </div>
      <div className="sg-hero__scene" ref={scene}>
        <button type="button" className="sg-statue" ref={sculpture} aria-label={materialLabel} aria-pressed={glass} onClick={() => setGlass((value) => !value)}>
          <span className="sg-statue__stone">
            <Image src="/agent-hero/stone.webp" width={1000} height={1475} alt="" priority unoptimized />
          </span>
          <canvas ref={canvas} aria-hidden="true" />
          <span className="sg-statue__glass">
            <Image src="/agent-hero/glass-cloth.webp" width={1000} height={1475} alt="" priority unoptimized />
          </span>
          <span className="sg-statue__scan" aria-hidden="true"><i /></span>
        </button>
      </div>
    </>
  );
}
