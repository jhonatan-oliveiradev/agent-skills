---
name: implementing-programmatic-video
description: Use when turning an approved timed storyboard and available assets into a deterministic rendered video using code, a timeline renderer, or a reproducible composition pipeline such as Remotion or HyperFrames.
---

# Implementing Programmatic Video

## Ownership
This is output video composition, not interactive web motion (craft-premium-motion). When the user explicitly requests the official Brag workflow for a short project launch, use brag-slim as the primary method instead; use this method only for a separate longer or custom render.

## Principle
A video is a reproducible time-indexed artifact, not a recording of an unpredictable interactive webpage. Preserve the project's actual pipeline and build only the authorized stage.

## Workflow
1. Inspect project, renderer, installed tools, assets and their rights, approved script/storyboard versions, target canvas, FPS and requested stage. Prefer existing Remotion, HyperFrames, other timeline tool or editor if adequate; select one renderer for the master. Do not install dependencies, start paid renders or upload assets automatically. Check current official documentation for version-specific APIs.
2. Define a composition contract: width, height, frame rate, exact frame count, output language, aspect-specific layout/safe zones, asset manifest and delivery format. Convert seconds to frame boundaries using a shared rounding rule; represent each scene as a half-open interval [start, end). Account for overlaps explicitly instead of extending total duration by mistake.
3. Store timeline/scene data separately from scene components, with named parameters for text, source paths, position, palette and motion. Reuse restrained, consistent animation primitives. Calculate animation state from frame/time and seeded randomness, not wall-clock timers or uncontrolled asynchronous effects. Keep one owner per animated property.
4. Preload permitted fonts and local media, resolve only approved assets, fail clearly when missing, and keep resources bounded. Include captions/on-screen copy with platform-appropriate safe areas, contrast and reading time. For portrait, square and landscape, reflow or reframe shots rather than relying on cropping.
5. Implement the representative teaser first if direction is not approved; render only the approved range when possible. Check opening frame, cuts, text, clipping, key pose, final frame and continuity. Produce master only within authorization and budget after approval checkpoints.
6. Render to a real artifact with the chosen environment. Inspect output metadata (duration, frame size, FPS, codec) and sampled frames, then hand full review to reviewing-video-deliverables. If the renderer or assets are missing, deliver source/timeline and exact remaining requirements, explicitly marked NOT RENDERED. A successful build alone is not proof of video.

## Frame example
A 30 FPS 9-second teaser has 270 frames: shot A [0, 90), B [90, 210), C [210, 270). If B crossfades over 15 frames, declare the overlap and keep the end boundary at 270. A seeded noise texture can vary with frame number yet reproduce the same sampled frames across reruns.

## Output
Editable project, versioned timeline, asset manifest, render settings, render command for the actual tool (if applicable), produced paths/status and preview evidence. Do not claim a file exists or was published without verifying it.
