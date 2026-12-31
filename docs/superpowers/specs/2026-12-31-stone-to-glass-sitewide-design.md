# Stone to glass, sitewide: design

Follows `2026-12-31-home-stone-to-glass-design.md` (merged in PR 156).

## Request

Jhonatan approved the home and asked for four improvements: a more beautiful eclipse reconstruction, better pack illustrations, a footer closer to a dithered seascape reference but set in Ancient Greece with a subtle animation or interaction, and the same design on the other pages, the menu, and the preloader.

## Decisions

- **Palette and type.** Blue `#372cf8`, cloth green `#256b47`, stone `#e3e1dc`, black. These replace the older studio blues in `globals.css`. Instrument Sans sets everything except code, commands, and paths.
- **Page heroes.** Each route pairs one sculpture with one ground through `RouteArt`. The menu shows the same pair for its destination.
- **Header.** Wordmark and menu button only. Language and theme moved into the menu, which keeps the bar quiet over full-screen art.
- **Eclipse.** Tsukihara's own theme is the "lunar kintsugi", so the moon arrives as 17 gold-edged shards and scrolling joins them. The strip below freezes five moments. With reduced motion or no script the moon is whole, which is the behavior the case describes.
- **Packs.** Exploded button, stroboscopic exposures, and a temple plan, drawn as SVG that responds to the pack controls.
- **Footer.** Eight dithered plates with scroll and pointer parallax, ink ripples on the water, a trireme, and a flock. Night plates in the dark theme. Still under reduced motion.
- **Recovery pages and preloader.** 404 and error pages use `RouteArt`; the preloader turns the statue from stone to glass.

## Rules for later changes

- Add a page hero with `RouteArt` instead of new hero CSS. Composition lives in `studio-interior.css`, grounds in `route-art.css`.
- Art is generated from `docs/art/`; do not hand-edit the exported files.
- Every animated scene must be complete and readable without script and with reduced motion.
