---
name: scroll-video-hero
description: Build a full-screen hero where scrolling scrubs through an MP4 (scroll-controlled video), with synced text states, mobile and reduced-motion fallbacks. Use when asked for a "scroll video hero", "video that plays as you scroll", or scroll-scrubbed product/brand video at the top of a site.
---

# Scroll-controlled video hero

Adapted from the NomadaToast "Emergent Scroll Video Hero Kit" (which was a prompt for the Emergent builder). This version is for building it directly in code, in the project's own design system. Do not clone another website's look or branding; use the reference only for the interaction idea.

## Inputs
- An MP4 the user owns or has rights to (never present AI-generated footage as real client work).
- The site's existing design tokens/fonts. Keep everything outside the hero unchanged.
- Optional cue points (timestamps where text should change). If missing, split the clip evenly into 3–4 beats.

## Prepare the video (ffmpeg)
Scrubbing needs every frame to be a keyframe, or seeking stutters:
```
ffmpeg -i in.mp4 -an -vf "scale=-2:1080,fps=30" -c:v libx264 -preset slow -crf 23 -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart hero.mp4
ffmpeg -i in.mp4 -an -vf "scale=-2:720,fps=24"  -c:v libx264 -preset slow -crf 26 -g 1 -pix_fmt yuv420p -movflags +faststart hero-sm.mp4
ffmpeg -i in.mp4 -vframes 1 -q:v 3 hero-poster.jpg
```
Keep the mobile file small (aim < 3 MB). Very long clips: trim to 4–8 s.

## Structure
- Outer section `height: 300–400vh` (scroll distance), inner `position: sticky; top: 0; height: 100svh; overflow: hidden`.
- `<video muted playsinline preload="auto" poster>` filling the sticky layer (`object-fit: cover`). Set the `muted` attribute in the DOM for iOS. Never autoplay as the primary behaviour.
- Progress `p = clamp(-rect.top / (rect.height - innerHeight), 0, 1)` on scroll via one rAF-throttled listener (passive). No nested scroll containers.
- Smooth the seek: keep `target = p * duration`, and in a rAF loop ease `current += (target - current) * 0.15`, set `video.currentTime = current` only when `|delta| > 1/60` and the previous seek finished (`seeked` event). This avoids jank.
- Text states: an array of `{ from, to, eyebrow, heading, body }` in 0..1 progress; fade/translate each in by its local progress. Keep copy short so the video stays dominant. Legible scrim gradient behind text.
- Primary CTA visible in the first state (and at the end).

## Fallbacks
- `prefers-reduced-motion`: no scrubbing; show the poster (or a single still frame) with all text stacked, section height `100svh`.
- Mobile: use `hero-sm.mp4`. If seeking is unreliable (older iOS, Low Power Mode blocks video), fall back to stepped cue points: snap `currentTime` to the cue frame for each text state, or swap to pre-extracted JPG frames drawn on a `<canvas>` (extract ~60 frames with `ffmpeg -vf fps=10`).
- Preload: on first touch/scroll call `video.load()`; for iOS prime with `play().then(pause)`.

## Checks (verify with Playwright screenshots at 390×844 and 1440×900)
- Video fills the whole first viewport; not a card or side tile.
- Scrolling moves the video forward and backward smoothly; text states line up with the footage.
- No horizontal overflow; nav and sticky CTAs still work; reduced-motion shows a static, readable hero.
- Lighthouse: poster shows instantly (LCP), video doesn't block first paint.
