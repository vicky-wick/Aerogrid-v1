# AeroGrid — Design system

Based on the Apple design analysis in `DESIGN.reference.md`, adapted to a **dark-only** site.

## Rules
- **Surfaces:** black `#000000` and dark grey `#161617` tiles alternate edge-to-edge; the colour change is the section divider (no borders between sections). Cards `#1d1d1f`, radius 18px, no shadow.
- **One interactive colour:** Action Blue. Pill CTAs `#0066cc` (hover `#0071e3`), links and accents on dark `#2997ff`. Green `#45c35b` only in the logo and for the "charging" state in 3D/telemetry.
- **No decorative gradients.** Two-tone headlines (white + `#86868b`) replace the old gradient text. Gradients exist only as fades over the 3D scene/photos for legibility.
- **Type:** SF Pro Display/Text on Apple devices, Inter elsewhere. Headlines 600 with tight tracking (`.h-hero` 56–72px, `.h-section` 40px). Body 17px / 1.47. Eyebrow = 14px/600 grey.
- **Buttons:** `.btn-primary` (blue pill) and `.btn-secondary` (blue outline pill), press = `scale(.95)`. `.btn-sm` for the nav.
- **Nav:** 48px, translucent black with blur on scroll, 12px links.
- **Layout:** content max 1120px; page headers and CTAs centred.
