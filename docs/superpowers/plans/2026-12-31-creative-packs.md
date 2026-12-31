# Creative packs Implementation Plan

> **For agentic workers:** Use the approved modular design; work in isolated clone, test then integrate.

**Goal:** Add 12 reusable skills and two active packs in the existing development catalog.
**Architecture:** Distinct primary owners by stage, canonical skills/<slug>/SKILL.md, bilingual metadata and existing generated catalog. No new runtime dependencies.
**Tech Stack:** Markdown, JSON, Node test runner, existing installers and website.
**Spec:** docs/superpowers/specs/2026-12-31-creative-packs-design.md

## Tasks
- [ ] Add failing tests for exact pack membership, metadata, category, real installs and routing.
- [ ] Author Social Content Studio: planning-social-content-series, writing-social-narratives, writing-social-captions, directing-social-visuals, designing-social-formats, preparing-social-publication.
- [ ] Author Cinematic Video Studio: scripting-cinematic-videos, storyboarding-cinematic-videos, producing-video-assets, implementing-programmatic-video, designing-video-sound, reviewing-video-deliverables.
- [ ] Integrate categories in validator/schema, documentation, package descriptions and web labels where required; extend routing scenarios, regenerate canonical catalog using npm run catalog:generate.
- [ ] Test missing evidence, repeated templates, story vs reel, unavailable renderer, false permission, sound rights and publication gates. Independent behavior review and structural verification. Run npm test and npm run validate. Report any baseline issue; don't claim video render from documentation.
- [ ] Review exact diff for private data, open a draft PR against the current catalog base for review (no direct main change).

## Review focus
No private assets or absolute paths in public docs; no duplication of existing copy/motion skills; no fake renders or publishing permission; format adaptation not crop-only; no unlicensed audio, no model-specific promises.
