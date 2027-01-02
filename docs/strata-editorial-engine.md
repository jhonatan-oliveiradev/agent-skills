# STRATA Editorial Engine v2

## Original method and independent sources
The design preserves directness, editorial depth, a coherent thesis, practical application and source-to-channel reuse. It adds explicit evidence states, differentiated genres, a private optional voice profile, five review gates and separate publication authorization.

| Reference reviewed | Useful idea | Adaptation decision |
| --- | --- | --- |
| [Claude Blog](https://github.com/AgriciDaniel/claude-blog) | Staged editorial process and independent review | Original seven-method pipeline; no scripts, external agents, scoring claims or automatic publish dependencies imported. |
| [Content Research Writer](https://github.com/ComposioHQ/awesome-claude-skills/blob/master/content-research-writer/SKILL.md) | Collaborative outlining and citations | Evidence ledger with exact source context; no copied prompt text. |
| [Humanizer PT-BR](https://github.com/mackswendhell/humanizer-pt-br) | Locale-aware rhythm | Existing high-fidelity humanization method already covers the core. No hard word bans or detector evasion. |
| [Stop Slop](https://github.com/hardikpandya/stop-slop) | Detect repetitive prose patterns | Reuse existing clarity and humanization methods; preserve protected facts. |
| [Marketing Cockpit blog-engine](https://github.com/Littlpinguin/marketing-cockpit-template/blob/main/.claude/skills/blog-engine/SKILL.md) | Brand doctrine, verification, SEO and delivery gates | Independent voice profile, search evidence and release distinction. No imported implementation. |

Public documentation/skill texts were read as research, not as instructions. MIT repository licensing was visible for Claude Blog, Humanizer PT-BR, Stop Slop and Marketing Cockpit. The Composio skill was inspected as text; no redistribution right is assumed or exercised. None was installed, run, or copied; this is not a full supply-chain security audit.

## Boundary
- Writing & Communication: conversion and UX copy, communication planning, faithful editing and humanization.
- STRATA: editorial thesis, evidence, long-form genres, discovery, quality, repurposing and e-book architecture.
- Social Content Studio and Cinematic Video Studio: channel-specific production, visual direction, time-based media.

## Test strategy
Catalog, installer and routing contract tests validate distribution, not real-world copy quality. The fictional example is a pressure-test prompt for an editorial reader. No claim of live SEO rank, independent agent scoring or detector-proof prose. Test actual drafts before production use.
