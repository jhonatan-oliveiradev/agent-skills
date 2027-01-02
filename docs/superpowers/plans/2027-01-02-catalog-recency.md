# Catalog recency implementation

**Goal:** Display honest, expiring release badges and sort packs by launch. 
**Architecture:** Canonical manifest dates flow into localized items, with a shared pure recency function and client component. Responsive CSS respects existing design system.
**Tech Stack:** JSON, Node, Next.js, React, TypeScript, Vitest.
**Spec:** docs/superpowers/specs/2027-01-02-catalog-recency-design.md

- [ ] Add validator/generator tests and backfill publication timestamps from main.
- [ ] Test expiry boundaries, localization and ordering; implement resolver and shared badge, with no hydration divergence.
- [ ] Wire catalog rows, details, composition, and curated home; prevent title word fragmentation and verify on compact widths.
- [ ] Run root tests, catalog validation, web tests, lint, typecheck and production build; open isolated PR for review.

Review focus: unknown/invalid/future dates, equal timestamps, planned packs, a new release with an update, tab left open across expiry, long Portuguese title at narrow width.
