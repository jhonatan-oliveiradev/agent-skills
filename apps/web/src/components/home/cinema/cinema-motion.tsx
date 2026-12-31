"use client";

import { useEffect } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CINEMA_QUERY, FLOW_QUERY, jumpTo, setScroller } from "./scroller";
import { playHeldScenes, playInFlow, playScanInFlow } from "./scenes";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Home motion owner: smooth scroll, header tone, and the scene timelines. */
export function CinemaMotion() {
  useGSAP(() => {
    const root = document.querySelector<HTMLElement>(".sg");
    if (!root) return;
    const media = gsap.matchMedia();
    media.add(CINEMA_QUERY, () => {
      // The attribute turns the static flow into held scenes, so without script the page stays complete.
      root.dataset.cinema = "on";
      const release = playHeldScenes(root);
      return () => { release(); delete root.dataset.cinema; };
    });
    media.add(FLOW_QUERY, () => playScanInFlow(root));
    media.add("(prefers-reduced-motion: no-preference)", () => playInFlow(root));
    return () => media.revert();
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".sg");
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!root || !header) return;
    const surfaces = Array.from(document.querySelectorAll<HTMLElement>(".sg [data-tone], .shore"));
    let frame = 0;
    let scene: HTMLElement | undefined;
    const sync = () => {
      frame = 0;
      const edge = header.getBoundingClientRect().bottom + 1;
      // Later surfaces are painted on top, so the last match is the visible one.
      const current = surfaces.findLast((element) => {
        const rect = element.getBoundingClientRect();
        return rect.top <= edge && rect.bottom > edge;
      });
      if (!current) return;
      scene = current;
      const night = current.matches(".shore") && document.documentElement.classList.contains("dark");
      header.dataset.productTone = current.dataset.tone === "light" && !night ? "sg-light" : "sg-dark";
      const bounds = current.getBoundingClientRect();
      const held = root.dataset.cinema === "on" && current.hasAttribute("data-stage") && bounds.bottom >= window.innerHeight - 1;
      // Pictures and gradients cannot be matched by a flat bar, so text passing beneath is softened instead.
      const pictured = current.matches(".sg-hero, .sg-finale");
      const resting = current.matches(".sg-hero") ? held || bounds.top > -80 : bounds.top > -24;
      header.toggleAttribute("data-veil", pictured && !resting);
      header.style.setProperty("--sg-header", held || pictured ? "transparent" : getComputedStyle(current).backgroundColor);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    // Held and flowing layouts have different heights; crossing the breakpoint keeps the reader's place.
    const cinema = window.matchMedia(CINEMA_QUERY);
    let settle = 0;
    const keepPlace = () => {
      const place = scene;
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (place && place !== surfaces[0]) jumpTo(place.getBoundingClientRect().top + window.scrollY);
      }, 320);
    };
    sync();
    cinema.addEventListener("change", keepPlace);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cinema.removeEventListener("change", keepPlace);
      window.clearTimeout(settle);
      cancelAnimationFrame(frame);
      header.style.removeProperty("--sg-header");
      delete header.dataset.productTone;
      delete header.dataset.veil;
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    let revision = 0;
    let stop = () => {};
    const update = async () => {
      const current = ++revision;
      stop();
      if (reducedMotion.matches || !finePointer.matches) return;
      const { default: Lenis } = await import("lenis");
      if (current !== revision) return;
      const lenis = new Lenis({ autoRaf: false, anchors: true, autoToggle: true, duration: 1.05 });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      setScroller(lenis);
      stop = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        setScroller(undefined);
        stop = () => {};
      };
    };
    void update();
    reducedMotion.addEventListener("change", update);
    finePointer.addEventListener("change", update);
    return () => {
      revision++;
      reducedMotion.removeEventListener("change", update);
      finePointer.removeEventListener("change", update);
      stop();
    };
  }, []);

  return null;
}
