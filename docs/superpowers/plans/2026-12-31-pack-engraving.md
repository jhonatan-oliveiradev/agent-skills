# Procedural Pack Engravings Implementation Plan

**Goal:** two distinct code-drawn scenes on pack detail and archive, with reusable layers.
**Architecture:** static SVG depth plates; one small server-rendered component and CSS-only hover. Existing RouteArt retained for other packs.
**Tech Stack:** Node generator, SVG, React/Next.js and CSS.
**Spec:** docs/superpowers/specs/2026-12-31-pack-engraving-design.md

- [ ] Produce two original, deterministic three-layer scenes with no external assets.
- [ ] Add tests verifying two slug mappings, three decorative plates, archive lazy loading and fallback for other packs.
- [ ] Implement component; wire it into hero and pack dossiers.
- [ ] Test both locales, desktop and mobile, reduced motion, no overlapping titles; verify reproducibility and asset budget.
- [ ] Open review PR without automatically merging.
