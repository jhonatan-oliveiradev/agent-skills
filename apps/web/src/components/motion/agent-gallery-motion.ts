import gsap from "gsap";

/** The reading order stays in the document; only the gallery layers move. */
export function animateAgentGallery(root: HTMLElement) {
  const thesis = root.querySelector<HTMLElement>(".agent-thesis");
  if (thesis) {
    const title = thesis.querySelector("h2");
    if (title) {
      gsap.fromTo(title.querySelectorAll("span"), { y: 22, opacity: .84 }, {
        y: 0, opacity: 1, stagger: .16, ease: "power2.out",
        scrollTrigger: { trigger: title, start: "top 92%", end: "top 51%", scrub: .38 },
      });
    }
    const figure = thesis.querySelector(".agent-thesis__art");
    const sculpture = figure?.querySelector("img");
    if (figure && sculpture) {
      gsap.fromTo(sculpture, { yPercent: 6, rotate: -2.5, scale: .98 }, {
        yPercent: 0, rotate: 0, scale: 1, ease: "power2.out",
        scrollTrigger: { trigger: figure, start: "top 97%", end: "top 49%", scrub: .45 },
      });
    }
  }

  const index = root.querySelector<HTMLElement>(".product-skills");
  if (!index) return;
  const title = index.querySelector("h2");
  if (title) {
    gsap.fromTo(title, { y: 19 }, {
      y: 0, ease: "power2.out",
      scrollTrigger: { trigger: title, start: "top 90%", end: "top 59%", scrub: .36 },
    });
  }
  const stage = index.querySelector("#skill-art-stage");
  const layer = stage?.querySelector("[data-gallery-stage-art]");
  if (stage && layer) {
    gsap.fromTo(layer, { y: 18, scale: .95 }, {
      y: 0, scale: 1, ease: "power2.out",
      scrollTrigger: { trigger: stage, start: "top 98%", end: "top 55%", scrub: .38 },
    });
  }

  root.querySelectorAll<HTMLElement>("[data-gallery-pattern]").forEach((pattern) => {
    const section = pattern.parentElement;
    if (!section) return;
    gsap.fromTo(pattern, { yPercent: 8, scale: 1.08 }, {
      yPercent: -5, scale: 1.04, ease: "none",
      scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: .5 },
    });
  });
}
