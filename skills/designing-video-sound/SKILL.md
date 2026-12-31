---
name: designing-video-sound
description: Use when a video needs narration planning or synchronization, sound effects, ambience, original or properly licensed music, dialogue cleanup, separate stems, audio editing, or mix verification.
---

# Designing Video Sound

## Principle
Sound carries emotion, meaning and timing. Keep narration intelligible, use silence deliberately, and maintain rights and source transparency for each layer.

## Workflow
1. Inspect the available script/storyboard or actual locked cut, existing audio, delivery requirements, language, intended voice, budget and permissions. Map spoken narration, ambience, intentional silence, interactions and major hits to timestamps.
2. For narration, prefer supplied recordings or voices authorized for the purpose. Verify timing by using actual waveform/duration when available; trim pauses and level coherently without harming articulation. Do not clone an identifiable voice without permission. When generation is authorized, audition a short sample before committing to a long or paid request.
3. For original music, use the environment's Sound plugin by default when available. Preserve an established user-preferred original-composition workflow, or compose original music using available suitable tools if Sound is unavailable. Use a specific third-party music model only when the user explicitly requests that model for this task. Compose using broad mood, rhythm, instrumentation and intensity; do not reconstruct any protected song, recognizable hook, melody or instrumental passage in code, notation, MIDI or audio. Do not fetch protected music from external sources. Work with user-supplied/authorized local recordings only within their permitted scope or create original material. Treat external music licensing claims as unverified until substantiated; permissions for use and edit/distribution must match the project. If rights are missing, omit music and mark it blocked, not a hidden placeholder.
4. Select or create original SFX/ambience purposefully: transitions, impacts, environmental texture and interaction feedback. Avoid placing a whoosh on every cut. Verify usage rights and any required attribution for actual assets; keep narration, music and effects independent.
5. Align cues to the approved frame/time boundaries; use fades, automation, selective masking reduction and dialogue-prioritized leveling. Keep headroom, avoid clipping and abrupt pops. Listen at ordinary volume, on headphones and a representative small speaker when possible; use current platform-specific loudness/peak requirements when available rather than treating a single target as universal.
6. Export separate voice, music and effects stems plus mixed master when authorized and tools permit. Preserve source recordings, document gains/fades and exact source/version, measure actual loudness/peak if tools support it, and inspect final sync with picture. If no audio generation/processing tool is available, deliver a cue sheet and explicit PENDING AUDIO status. Never claim you listened or measured when you did not.

## Cue sheet
Time range | layer | intent | asset/source/rights | gain/automation | status. Example (invented): 0-3s room tone; 3-10s explanatory voice with low original pulse underneath; 10s short original hit aligned to reveal; 10-14s clean voice tail; 14-16s quiet resolution. Do not use song-title references as hidden composition instructions.

## Quality checks
Check narration audibility, sync, cuts, mono/small-speaker translation if feasible, clipping, distracting frequency overlap and rights. Captions complement sound, not replace verifying spoken content.
