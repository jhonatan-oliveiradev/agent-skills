"use client";

import { useEffect, useRef } from "react";
import { clipWaterStrokes, inkRipple, isWaterPoint, stepParallax, type Ripple, type WaterOccluder } from "./shoreline-motion";
import masks from "./shoreline-water-masks.json";

/** Attic shoreline, engraved in one ink. Each plate is pinned to its own edge, so the bay opens with the window. */
const plates = [["hills", 5], ["sea", 0], ["cape", 10], ["acropolis", 14], ["trireme", 20], ["branch", 34], ["grass-right", 46], ["grass-left", 46]] as const;
const seaHeight = 222;

export function Shoreline() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const scene = root.current!;
    const water = canvas.current!;
    const layers = Array.from(scene.querySelectorAll<HTMLElement>("[data-depth]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = 0;
    let current = 0;
    let last = { x: -99, y: -99 };
    let ripples: Ripple[] = [];
    const occludingLayers = layers.filter(layer => layer.dataset.plate! in masks);
    function waterOccluders(box: DOMRect): WaterOccluder[] {
      return occludingLayers.flatMap(layer => {
        const rect = layer.getBoundingClientRect();
        if (!rect.width || !rect.height) return [];
        return [{
          x: Math.round(rect.left - box.left),
          y: Math.round(rect.top - (box.bottom - seaHeight)),
          rows: masks[layer.dataset.plate as keyof typeof masks],
        }];
      });
    }

    function draw(now: number) {
      frame = 0;
      current += (target - current) * .07;
      if (Math.abs(target - current) < .002) current = target;
      for (const layer of layers) layer.style.translate = `${stepParallax(current, Number(layer.dataset.depth))}px`;

      const context = water.getContext("2d");
      ripples = ripples.filter((ripple) => now - ripple.born < 1900);
      if (context) {
        context.clearRect(0, 0, water.width, water.height);
        context.fillStyle = getComputedStyle(scene).getPropertyValue("--shore-ripple");
        if (ripples.length) {
          const occluders = waterOccluders(scene.getBoundingClientRect());
          for (const ripple of ripples) {
            for (const [x, y, width] of clipWaterStrokes(inkRipple(ripple, now), water.width, seaHeight, occluders)) {
              context.fillRect(x, y, width, 1);
            }
          }
        }
      }
      if (ripples.length || current !== target) schedule();
    }
    function schedule() { frame ||= requestAnimationFrame(draw); }
    function onMove(event: PointerEvent) {
      if (reduced.matches) return;
      const box = scene.getBoundingClientRect();
      if (event.pointerType === "mouse") target = (event.clientX - box.left) / box.width - .5;
      const x = event.clientX - box.left;
      const y = event.clientY - (box.bottom - seaHeight);
      if (y > 6 && isWaterPoint(x, y, box.width, seaHeight, waterOccluders(box)) && Math.hypot(x - last.x, y - last.y) > 46) {
        if (water.width !== Math.round(box.width)) water.width = Math.round(box.width);
        ripples = [...ripples.slice(-7), { x, y, born: performance.now() }];
        last = { x, y };
      }
      schedule();
    }
    function onLeave() { target = 0; last = { x: -99, y: -99 }; schedule(); }
    function onPreference() { if (reduced.matches) { target = current = 0; ripples = []; schedule(); } }

    scene.addEventListener("pointermove", onMove);
    scene.addEventListener("pointerdown", onMove);
    scene.addEventListener("pointerleave", onLeave);
    reduced.addEventListener("change", onPreference);
    return () => {
      cancelAnimationFrame(frame);
      scene.removeEventListener("pointermove", onMove);
      scene.removeEventListener("pointerdown", onMove);
      scene.removeEventListener("pointerleave", onLeave);
      reduced.removeEventListener("change", onPreference);
    };
  }, []);

  return (
    <div className="shoreline" aria-hidden="true" ref={root}>
      {plates.map(([plate, depth]) => <i key={plate} data-plate={plate} data-depth={depth || undefined} />)}
      <canvas ref={canvas} width={1} height={seaHeight} />
      <div className="shoreline__flock">{[0, 1, 2, 3, 4].map((bird) => <b key={bird} />)}</div>
    </div>
  );
}
