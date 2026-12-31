"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CINEMA_QUERY, jumpTo } from "./scroller";
import { offsetForStep, stepAt } from "./scroll-steps";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Drives a stepped component from its nearest `[data-steps]` scene.
 * Outside held scenes the component keeps working as plain tabs.
 */
export function useScrollSteps(scope: RefObject<HTMLElement | null>, count: number, onStep: (index: number) => void) {
  const trigger = useRef<ScrollTrigger | null>(null);

  useGSAP(() => {
    const scene = scope.current?.closest<HTMLElement>("[data-steps]");
    if (!scene) return;
    const media = gsap.matchMedia();
    media.add(CINEMA_QUERY, () => {
      let current = -1;
      const sync = (self: ScrollTrigger) => {
        const next = stepAt(self.progress, count);
        if (next !== current) onStep(current = next);
      };
      trigger.current = ScrollTrigger.create({ trigger: scene, start: "top top", end: "bottom bottom", onUpdate: sync });
      return () => { trigger.current = null; };
    });
    return () => media.revert();
  }, { scope });

  return (index: number) => {
    const held = trigger.current;
    if (held) jumpTo(offsetForStep(index, count, held.start, held.end));
  };
}
