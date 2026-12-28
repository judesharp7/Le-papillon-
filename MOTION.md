# Le Papillon — Motion & 3D System

A cinematic, transform-only motion layer layered over the existing dark glassmorphism brand
(`#181a20 → #23243a`, violet `#6c63ff`, cyan `#48c6ef`, Playfair Display / DM Sans).
Nothing in this system replaces the brand identity; it adds depth, tactility and editorial pacing.

## Architecture

| File | Responsibility |
| --- | --- |
| `lib/motion.ts` | Single source of truth for easings, durations, parallax depths, tilt/magnetic/cursor springs, DPR ceiling |
| `components/motion/SmoothScrollProvider.tsx` | Lenis smooth scroll + shared `progress`/`velocity` MotionValues; native scroll under reduced motion |
| `components/motion/MotionProvider.tsx` | Mounts the scroll provider and the custom cursor once in the root layout |
| `components/motion/PageTransition.tsx` | Root-layout `AnimatePresence` curtain wipe on pathname change (`/`, `/collections`, `/admin`) |
| `components/motion/ParallaxLayer.tsx` | 3 depth layers: `far` 0.2×, `mid` 0.5×, `near` 0.9× |
| `components/motion/RevealSection.tsx` | `whileInView`, `once: true`, `amount: 0.3`, 80ms stagger via variants |
| `components/motion/TextReveal.tsx` | Word-mask hero headline (words rise out of `overflow: hidden`) |
| `components/motion/TiltCard.tsx` | ±12° pointer tilt, specular highlight and lift shadow via `useMotionValue`/`useSpring` |
| `components/motion/MagneticButton.tsx` | Primary CTA magnetic drift within a 40px radius |
| `components/motion/CustomCursor.tsx` | Blend-mode dot + spring trailing ring that grows over interactive targets |
| `components/motion/CountUp.tsx` | `useSpring`-driven admin stat counters |
| `components/3d/FloatingProducts.tsx` | Floating orbs with scroll-velocity distortion and pointer camera parallax; Bloom when GPU allows |
| `components/3d/ButterflyHero3D.tsx` | Low-poly flapping butterfly, violet/cyan emissive materials, `Environment preset="night"` |
| `components/3d/ButterflyFallback.tsx` | 2D SVG butterfly for `PerformanceMonitor` decline, coarse pointers and reduced motion |
| `components/layout/ButterflyLoader.tsx` | Elegant butterfly loading schema (replaces the emoji loader) in `app/loading.tsx` and lazy routes |
| `components/sections/HeroSection.tsx` | 3-layer parallax hero + word-mask headline + magnetic CTAs |
| `components/sections/CollectionsScene.tsx` | Sticky-pinned Summer/Autumn/Winter crossfade with progress bar |

All 3D components are loaded with `dynamic(..., { ssr: false })` from client components only.
Below-the-fold scenes and modals are lazy-loaded so the initial payload stays small.

## Tuning speeds & feel

Edit `lib/motion.ts` — every component reads from it:

| Constant | Default | Change to… |
| --- | --- | --- |
| `MICRO_TRANSITION` | `0.18s`, ease-out-expo `[0.16, 1, 0.3, 1]` | Adjust hover/press responsiveness |
| `DEPTH_LAYERS` | `{ far: 0.2, mid: 0.5, near: 0.9 }` | Reduce parallax separation |
| `PARALLAX_DISTANCE` | `320` | Increase/decrease total parallax travel |
| `TILT_MAX_DEG` | `12` | Cap card rotation |
| `TILT_SPRING` | stiffness 180, damping 20, mass 0.6 | Soften or stiffen card tilt |
| `MAGNETIC_RADIUS` / `MAGNETIC_STRENGTH` | `40px` / `0.35` | Change CTA pull radius / intensity |
| `CURSOR_SPRING` | stiffness 260, damping 28, mass 0.4 | Change trailing ring lag |
| `VELOCITY_DISTORTION` / `MAX_DISTORTION` | `0.0008` / `0.55` | Tame 3D orb reaction to fast scrolling |
| `CURTAIN_DURATION` | `0.72s` | Shorten route wipe |
| `CANVAS_DPR` | `[1, 1.75]` | Lower top DPR for weaker GPUs |

Lenis duration/easing lives in `SmoothScrollProvider.tsx` (`duration: 1.1`).
Scene order and copy are managed in `/admin → Collections` (persisted in `localStorage`).

## Disabling individual effects

- **Lenis smooth scroll:** remove `<SmoothScrollProvider>` from `components/motion/MotionProvider.tsx`
  or pass `duration: 0` to the Lenis constructor.
- **Custom cursor:** remove `<CustomCursor />` from `MotionProvider.tsx`.
- **Route curtain wipe:** remove the second `<AnimatePresence>` block in `PageTransition.tsx`
  (keep the first for page fades).
- **3D scenes:** remove `<FloatingProducts />` or `<ButterflyHero3D />` from `HeroSection.tsx`
  — the SVG fallback in `ButterflyFallback.tsx` remains available.
- **Bloom postprocessing:** remove `<EffectComposer>` from `FloatingProducts.tsx` and
  `ButterflyHero3D.tsx`, and uninstall `@react-three/postprocessing` + `postprocessing`.
- **Card tilt / magnetic / parallax / cursor:** comment out the corresponding wrapper in
  `ProductCard.tsx`, `HeroSection.tsx`, or `MagneticButton.tsx` usages.
- **Grain overlay:** remove `<div className="lp-grain" />` from `app/layout.tsx`.

## Reduced-motion testing

Every effect respects `prefers-reduced-motion: reduce`:

1. In Chrome DevTools → Rendering → **Emulate CSS media feature `prefers-reduced-motion: reduce`**.
2. Verify:
   - Lenis is not instantiated; native scrolling works at full speed.
   - `ParallaxLayer` transforms are zero; 3D orbs and butterfly stop animating and the
     butterfly falls back to its static 2D SVG.
   - `RevealSection` / `TextReveal` / `CountUp` show final content immediately.
   - `TiltCard`, `MagneticButton` and `CustomCursor` do not activate.
   - `PageTransition` uses short opacity fades with no curtain wipe.
   - `CollectionsScene` renders a stacked static list instead of a sticky pin.
   - All CSS keyframes in `app/globals.css` are neutralised by the media query.
3. On a coarse-pointer device (phone/tablet), the custom cursor and tilt/magnetic effects
   stay disabled while parallax and scroll reveals remain active.

## Performance budget

- Only `transform` and `opacity` are animated (plus a one-time `filter` de-blur on reveal).
- 3D DPR capped at `[1, 1.75]`, `antialias: false`, `multisampling: 0`.
- `PerformanceMonitor` drops Bloom and halves orb count on declining FPS, and swaps
  the butterfly for the SVG fallback.
- Target: 60fps on mid-range Android, Lighthouse mobile ≥ 85.

## Acceptance checklist

- [x] Lenis smooth scroll active; respects `prefers-reduced-motion`.
- [x] 3-layer parallax at 0.2× / 0.5× / 0.9× on the hero.
- [x] Scroll reveals with `whileInView`, `once: true`, `amount: 0.3`, 80ms stagger.
- [x] Sticky-pinned Collections scene with Summer/Autumn/Winter crossfade + progress.
- [x] 3D tilt product cards (±12°, specular highlight, lift shadow).
- [x] Magnetic CTA buttons (40px radius).
- [x] Route-change curtain wipe via root layout `AnimatePresence`.
- [x] Word-mask hero headline + custom cursor with trailing ring.
- [x] `FloatingProducts.tsx` reacts to scroll velocity and pointer camera parallax.
- [x] `ButterflyHero3D.tsx` low-poly flapping butterfly + `Environment preset="night"` + SVG fallback.
- [x] All 3D client-only via `dynamic(..., { ssr: false })`.
- [x] Elegance pass: 4% SVG grain, 1px violet→transparent dividers, layered glass cards,
      `clamp(3rem, 8vw, 9rem)` display headings, `-0.03em` tracking, 1.7 line-height,
      180ms ease-out-expo micro-interactions, editorial light theme toggle.
- [x] 5 seasonal + 11 Nigerian heritage categories; 20 products (12 new); Naira pricing,
      culturalOrigin, occasion, fabricNote, careNote, customTailoring, sizeSystem + size chart modal.
- [x] Animated occasion / culture / fabric / category filters.
- [x] 3-step Made to Measure modal routing summary to WhatsApp with `LP-XXXX-XXXX` reference.
- [x] Prisma schema extended + `prisma/seed.ts` for Nigerian catalogue.
- [x] `/admin` private owner-only analytics (server-verified email + phone + password),
      traffic, products bought, revenue/COGS/gross profit, plus a signed-in Curation tab.
- [x] Elegant butterfly loading schema replacing the butterfly emoji.
- [x] `npm run build` passes with zero TypeScript errors.
- [x] Pushed to `main` → Vercel production auto-deploy verified.

## Database & environment note

`prisma/schema.prisma` was extended with the 11 heritage `Category` values plus `Occasion`,
`SizeSystem`, `Product.costPrice` and `PageView` for traffic tracking. No migration has been
applied to a live database; run `npm run db:push && npm run db:seed` when `DATABASE_URL` is
configured. See `ADMIN_SETUP.md` for owner login env vars (`ADMIN_EMAIL`, `ADMIN_PHONE`,
`ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`). API routes (`/api/products`, `/api/orders`,
`/api/auth`) still require `DATABASE_URL`, `NEXTAUTH_SECRET`, and Stripe/Google keys on Vercel;
the storefront itself does not.
