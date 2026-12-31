import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { jumpTo } from "./scroller";

const HIDDEN = "inset(0% 0% 100% 0%)";
const SHOWN = "inset(0% 0% 0% 0%)";

function held(trigger: Element, scrub = 0.6) {
  return gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger, start: "top top", end: "bottom bottom", scrub },
  });
}

/** Reveals an overlapping scene at the exact moment the previous one has become its background colour. */
export function goLive(section: HTMLElement) {
  const trigger = ScrollTrigger.create({
    trigger: section, start: "top 4px", end: "max",
    onToggle: ({ isActive }) => section.toggleAttribute("data-live", isActive),
  });
  // `isActive` is undefined until the first refresh, and an undefined force would flip the attribute on.
  section.toggleAttribute("data-live", Boolean(trigger.isActive));
}

/**
 * Keyboard focus can land in a scene the scroll has not reached (or has already left).
 * Move to a frame where that scene's controls are on screen.
 */
function followFocus(section: HTMLElement, rest: number, from: number, to: number) {
  const trigger = ScrollTrigger.create({ trigger: section, start: "top top", end: "bottom bottom" });
  const onFocus = (event: FocusEvent) => {
    if (!(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible")) return;
    const { start, end } = trigger;
    const progress = (window.scrollY - start) / (end - start);
    if (progress < from || progress > to) jumpTo(start + (end - start) * rest);
  };
  section.addEventListener("focusin", onFocus);
  return () => section.removeEventListener("focusin", onFocus);
}

/** Light runs down the statue; stone above the line has already become glass. */
function scan(timeline: gsap.core.Timeline, hero: Element, at: number, duration: number) {
  timeline
    .fromTo(hero.querySelector(".sg-statue__glass"), { clipPath: HIDDEN }, { clipPath: SHOWN, duration }, at)
    .fromTo(hero.querySelector(".sg-statue__stone"), { clipPath: SHOWN }, { clipPath: "inset(100% 0% 0% 0%)", duration }, at)
    .fromTo(hero.querySelector(".sg-statue__scan i"), { yPercent: -100 }, { yPercent: 700, duration }, at)
    .fromTo(hero.querySelector(".sg-statue__scan"), { autoAlpha: 0 }, { autoAlpha: 1, duration: duration * 0.08 }, at)
    .to(hero.querySelector(".sg-statue__scan"), { autoAlpha: 0, duration: duration * 0.12 }, at + duration * 0.9);
}

function playHero(hero: Element) {
  const find = (selector: string) => hero.querySelector(selector);
  const timeline = held(hero);
  timeline
    .to([find(".sg-hero__a"), find(".sg-hero__marker")], { yPercent: -60, opacity: 0, duration: 0.1 }, 0.02)
    .to([find(".sg-hero__b"), find(".sg-hero__intro")], { yPercent: 40, opacity: 0, duration: 0.1 }, 0.04);
  scan(timeline, hero, 0.02, 0.36);
  timeline
    .fromTo(find(".sg-hero__method span"), { yPercent: 112 }, { yPercent: 0, duration: 0.18, ease: "power3.out" }, 0.24)
    .to(find(".sg-hero__shade"), { opacity: 1, duration: 0.16 }, 0.24)
    .to(find(".sg-hero__shade"), { opacity: 0, duration: 0.1 }, 0.6)
    .to(find(".sg-hero__scene"), { scale: 1.14, duration: 0.6, ease: "sine.inOut" }, 0)
    .to(find(".sg-hero__method"), { yPercent: 60, opacity: 0, duration: 0.1, ease: "power2.in" }, 0.6)
    .to(find(".sg-hero__scene"), { scale: 9, yPercent: 14, duration: 0.36, ease: "power2.in" }, 0.6)
    .to(find(".sg-hero__light"), { opacity: 0, duration: 0.2 }, 0.66)
    .to(find(".sg-hero__cloth"), { opacity: 1, duration: 0.14 }, 0.84);
}

function playRequest(section: Element) {
  const find = (selector: string) => section.querySelector(selector);
  const [brief, method] = section.querySelectorAll(".sg-request__folio > div");
  held(section)
    .fromTo(find(".sg-request__a"), { yPercent: 45, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.09, ease: "power2.out" }, 0)
    .fromTo(find(".sg-request__hand"), { yPercent: 105, rotate: -12 }, { yPercent: 0, rotate: 0, duration: 0.36, ease: "power2.out" }, 0)
    .fromTo(brief, { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.08)
    .to(brief, { opacity: 0, y: -24, duration: 0.08 }, 0.34)
    .fromTo(find(".sg-request__b"), { clipPath: "inset(-10% 100% -20% 0%)" }, { clipPath: "inset(-10% -5% -20% 0%)", duration: 0.2, ease: "power2.inOut" }, 0.3)
    .fromTo(method, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.4)
    .fromTo(find(".sg-request__note"), { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.48)
    .fromTo(find(".sg-request__cube"), { scale: 0 }, { scale: 1, duration: 0.22, ease: "power2.in" }, 0.76);
}

/** Desktop: every transition carries an object from one scene into the next. */
export function playHeldScenes(root: HTMLElement) {
  const cleanups = ([[".sg-hero", 0, 0, 0.04], [".sg-request", 0.64, 0.58, 0.76], [".sg-method", 0.16, 0, 1.05]] as const).flatMap(([selector, rest, from, to]) => {
    const section = root.querySelector<HTMLElement>(selector);
    return section ? [followFocus(section, rest, from, to)] : [];
  });

  const hero = root.querySelector(".sg-hero");
  if (hero) playHero(hero);
  const request = root.querySelector(".sg-request");
  if (request) playRequest(request);
  root.querySelectorAll<HTMLElement>(".sg-request, .sg-method").forEach(goLive);
  const method = root.querySelector(".sg-method");
  if (method) {
    gsap.from(method.querySelectorAll(".sg-method__stage > *"), {
      y: 60, opacity: 0, duration: 0.9, stagger: 0.1, ease: "expo.out",
      scrollTrigger: { trigger: method, start: "top 4px", toggleActions: "play none none reverse" },
    });
  }

  const cases = gsap.utils.toArray<HTMLElement>(".sg-case", root);
  cases.slice(1).forEach((next, index) => {
    gsap.to(cases[index].querySelector(".sg-case__inner"), {
      scale: 0.92, yPercent: -5, ease: "none",
      scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
    });
  });

  const finale = root.querySelector(".sg-finale");
  const statue = finale?.querySelector(".sg-finale__statue");
  if (finale && statue) {
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: finale, start: "top bottom", end: "bottom bottom", scrub: 0.6 } })
      .fromTo(statue, { yPercent: 40 }, { yPercent: 0, duration: 0.42, ease: "power2.out" }, 0)
      // It sinks and resurfaces at the edge; sliding across would pass behind the install steps.
      .to(statue, { yPercent: 115, duration: 0.2, ease: "power1.in" }, 0.44)
      .set(statue, { xPercent: 78, scale: 1.25 }, 0.66)
      .to(statue, { yPercent: 32, duration: 0.3, ease: "power2.out" }, 0.68);
  }

  return () => cleanups.forEach((cleanup) => cleanup());
}

/** Phones and short windows: the statue changes as the hero leaves, with nothing held. */
export function playScanInFlow(root: HTMLElement) {
  const hero = root.querySelector(".sg-hero");
  if (!hero) return;
  scan(gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: hero, start: "top top", end: "bottom 45%", scrub: 0.4 } }), hero, 0, 1);
}

/** Every screen: the arrival, and one quiet entrance for section headings. */
export function playInFlow(root: HTMLElement) {
  gsap.timeline({ delay: 0.95, defaults: { ease: "expo.out", duration: 1.1 } })
    .from(root.querySelector(".sg-statue"), { yPercent: 7, opacity: 0, clearProps: "transform,opacity" }, 0)
    .from(root.querySelectorAll(".sg-hero h1 > span > span"), { yPercent: 40, opacity: 0, stagger: 0.12, clearProps: "transform,opacity" }, 0.15);

  const headings = root.querySelectorAll<HTMLElement>(".sg-cases__intro > *, .sg-packs > header > *, .sg-pack > *, .sg-install__intro > *, .sg-close h2, .sg-close__next");
  headings.forEach((element) => {
    gsap.from(element, {
      y: 36, opacity: 0, duration: 0.9, ease: "expo.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: element, start: "top 88%", once: true },
    });
  });

  const eclipse = root.querySelector<HTMLElement>("[data-eclipse]");
  if (!eclipse) return;
  gsap.fromTo(eclipse, { "--p": 0 }, {
    "--p": 1, ease: "none",
    scrollTrigger: { trigger: eclipse.closest("[data-case]") ?? eclipse, start: "top 62%", end: "top -4%", scrub: 0.6 },
  });
  ScrollTrigger.create({ trigger: eclipse, toggleClass: { targets: eclipse, className: "is-live" } });
}
