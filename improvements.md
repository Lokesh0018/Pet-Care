# PawCare — Performance & Smoothness Improvements

An audit of the current site (`main` @ `b4beeff`) with measured evidence, the cause of each problem, and a concrete fix.
Items are ordered by impact on how smooth the site *feels*: scrolling first, then loading.

> **How this was measured.** Production build (`vite build`) served with `vite preview` on localhost, Chrome desktop,
> viewport 1516×732 at DPR 1.25, on the development machine. Tools: Long Animation Frames API (LoAF),
> PerformanceObserver (paint / LCP / layout-shift), MutationObserver (style writes), a scripted top-to-bottom scroll,
> and idle frame timing at fixed scroll positions.
>
> **Read the numbers with these caveats:**
> - Localhost has no network latency, so real-world load times will be *slower* than the load numbers here.
> - Chrome was driven by an automation extension that took screenshots during the tests, and the scroll test itself calls
>   `scrollTo` every frame. Absolute frame times are therefore pessimistic. The **relative** differences (section vs. section,
>   listener vs. listener) are the useful part.
> - Not measured: real phones, Safari/Firefox, a mobile network, Lighthouse scores, the reduced-motion path, and memory use.

---

## Snapshot

| Metric | Measured | Comment |
|---|---|---|
| JS (min / gzip) | react 312 / 98 KB · index 286 / 84 KB · motion (gsap+lenis) 140 / 51 KB · **three 927 / 245 KB** | three.js is 40 % of all JS |
| CSS (min / gzip) | 123 / 21 KB | 1,524 style rules, 53 `@keyframes` |
| First desktop load | ~3.9 MB, 16 requests | mostly hero video |
| First Paint / FCP | 348 ms / **1.8–3.3 s** (two loads) | every file had arrived by ~270 ms; the gap is main-thread work |
| LCP | **2.9 s**: the cinematic-hero paragraph | delayed by its entrance animation |
| CLS | 0.000 | good, keep it |
| Longest load task | **2.5 s frame** (1.16 s of it forced style/layout) | the animation setup for every section at mount |
| DOM | 3,932 elements (1,814 inside SVGs, 536 paw prints) | large for one page |
| Full-page style recalc | **~150 ms** | measured by setting one CSS variable on `<html>` |
| Scripted scroll, top → bottom | median frame 83 ms, p90 366 ms; all 77 frames > 20 ms | see the caveat above |
| Idle frame time (no input) | hero 25 ms · 3D section 53 ms · CTA 66 ms · footer 72 ms | CTA: 86 running CSS animations; footer: 100+ |
| Style/class writes, one scroll | 6,822 (median 58 per frame) | transform 3,676 · opacity 1,218 · transition-delay 926 · visibility 595 |
| Costly filters | 33 elements with `backdrop-filter`, 27 with `filter: blur` | GPU cost on every scrolled frame |

---

## Priority 1: scroll smoothness (biggest perceived win)

### 1. Stop forcing layout inside scroll handlers (layout thrash)

**Evidence (LoAF during the scroll test):**

| Listener | Frame time | Forced style/layout |
|---|---|---|
| `useActiveSection` rAF | 175 ms | 162 ms |
| Navbar `onscroll` (reads `window.scrollY`) | 130–201 ms | 129–197 ms |
| ScrollTrigger scroll handler | 137 ms | 127 ms |
| GSAP ticker | 140 ms | 100 ms |

**Cause.** Several independent listeners run on every scroll frame. Each one *reads* layout (`getBoundingClientRect`,
`window.scrollY`) right after another one *wrote* styles, so the browser recalculates style and layout several
times per frame. A full recalculation costs ~150 ms on this page (item 2), so these costs add up.

**Files**
- `src/hooks/useActiveSection.ts:16-23`: `getBoundingClientRect()` for every section on every scroll frame
- `src/components/navigation/Navbar.tsx:28`: `setScrolled(window.scrollY > 24)` on every scroll event
- `src/components/common/ScrollPawTrail.tsx`: its own scroll listener reads `scrollY`/`innerHeight`

**Fix**
- `useActiveSection`: switch to one `IntersectionObserver` with a thin "reading line" (for example
  `rootMargin: '-40% 0px -59% 0px'`). The browser then reports changes and nothing is read per frame.
- Navbar: observe a 1 px sentinel at the top of the page (or use `ScrollTrigger.create({ start: 24, onToggle })`)
  instead of reading `scrollY` on each event.
- Paw trail: take the scroll position from Lenis (`lenis.on('scroll', ({ scroll }) => …)`). Cache `innerHeight`
  on resize.
- Rule of thumb: in a scroll frame, do all reads first and all writes after. Use one source for the scroll value (Lenis).

**Expected impact:** this removes most of the 100–200 ms frames seen during scrolling. **Effort:** small (≈1–2 h).

### 2. Make each style recalculation cheaper (~150 ms for a full page)

**Evidence.** Changing one custom property on `<html>` cost 142–153 ms to restyle (4 runs). The page has 3,932
elements, 1,814 of them SVG nodes, 536 masked paw-print spans, and 1,524 style rules. Any change that affects the
whole page pays this: a font swap, a resize, `ScrollTrigger.refresh()`, or opening a dialog.

**Fix**
- Add `content-visibility: auto` with `contain-intrinsic-size` to the large decorative SVG scenes that contain no
  ScrollTriggers: the bath-scene art, the footer scene and the peeking-pets art. Their subtrees are then skipped while
  off-screen. Re-check ScrollTrigger start/end positions after the change.
- Render fewer nodes. Turn the 536 paw-print spans into one `<canvas>` (or one SVG with `<use>`) per section
  (item 13). Thin out repeated decoration such as stars, motes and grass tufts.
- For heavy desktop-only or mobile-only blocks, conditionally *render* them (`useMediaQuery`) instead of hiding them
  with `hidden lg:block`. Hidden nodes still cost style work.
- Keep CSS-variable writes off high-level elements during scroll. None were found today; keep it that way.

**Effort:** medium.

### 3. Lighten the CTA bath scene and the footer scene

**Evidence**
- Idle at the CTA: **86 running CSS animations, 79 of them on SVG child elements**. Frames average 66 ms, against
  25 ms at the hero with nothing running. The long frames there spend 26 ms rendering, 21 ms of it style/layout, with
  *no* script. The animations are processed on the main thread, not on the compositor.
- Idle at the footer: 100+ running animations. Frames average 72 ms; the long ones spend 46 ms rendering
  (32 ms style/layout).
- Pausing off-screen already works (the `.scene-paused` / IntersectionObserver pattern), so the cost is only paid
  while these scenes are visible.

**Fix**
- Cut the number of concurrent loops. Animate one parent `<g>` that holds a group of particles instead of every
  particle separately: bubbles (`cta-bub`/`cta-wobble`), motes, twinkles, stars, fireflies and grass.
- Move the most numerous particles (bubbles, motes, stars, fireflies) out of the SVG into absolutely positioned HTML
  elements animated with `transform`/`opacity`, which the compositor can run. Or draw them all into one small `<canvas>`.
- Give low-end devices (`navigator.hardwareConcurrency <= 4` or touch-only) a reduced particle set, the way
  `Canvas3D` already uses `compact`.

**Effort:** medium. **Impact:** these two scenes are where the site currently feels heaviest.

### 4. Spread out the animation setup at load (2.5 s main-thread block)

**Evidence.** The first long frame starts at 576 ms and lasts **2,537 ms** (2,480 ms blocking). React commit
work takes 2,111 ms, including **1,160 ms of forced style/layout**. The GSAP ticker adds 355 ms (346 ms forced
layout). Later frames: a 530 ms frame from the 120 ms `setTimeout` refresh, and a 177 ms frame from the `load`
refresh.

**Cause.** Every section's `useGsap` runs in `useLayoutEffect` at mount. That makes roughly 80 ScrollTriggers, and
each one measures layout as it is created, interleaved with `gsap.set`/`from` writes. Every measurement then forces
a page-wide recalc. The paw-trail build scans the text of the whole page in the same window. Then
`ScrollTrigger.refresh()` runs twice more: `src/layouts/RootLayout.tsx:36-38` on `load`, and `:68` after a 120 ms
timeout.

**Fix**
- Initialise below-the-fold animations lazily. Give `useGsap` a `lazy` option that waits until its section is
  within about one viewport (IntersectionObserver), or until `requestIdleCallback`, before creating timelines and
  triggers. Keep the cinematic hero immediate.
- Set initial hidden states in CSS, not with `gsap.set` per element. For example, under an `html.motion` class,
  `[data-reveal]{opacity:0;transform:translateY(40px)}`. That removes thousands of style writes from the mount path.
- Build `ScrollPawTrail` in `requestIdleCallback` after `load` and `document.fonts.ready`.
- Refresh once, after fonts are ready and `load` has fired. Drop the extra 120 ms refresh on first mount and keep it
  only for route changes.

**Expected impact:** FCP close to first paint, and no multi-second freeze before the page responds. **Effort:** medium.

### 5. Show the LCP text at first paint

**Evidence.** The LCP element is the hero paragraph (`<p data-ch="copy">`) at **2.9 s**, while FCP was 1.8 s.
The intro timeline hides it with `autoAlpha: 0` and only fades it in 1.0 s into the intro
(`src/components/hero/CinematicPetHero.tsx:31`). The eyebrow and CTAs are hidden the same way (lines 29–34).
Chrome only counts LCP once the element is visible.

**Fix.** Animate the heading and paragraph with `transform` or `clip-path` only, starting at full opacity. Or cut
their delays to under 0.3 s and keep the slower reveals for the decorations.
**Effort:** small.

---

## Priority 2: loading and bundle size

### 6. three.js: 927 KB for a few floating shapes

**Evidence**
- The `three` chunk is 927 KB minified (245 KB gzip). It contains the **whole** library: `CubeCamera`,
  `AnimationMixer`, `PositionalAudio`, `ObjectLoader` and so on are all present.
- The scene uses `mesh`, `group`, four geometry types, `MeshPhysicalMaterial`, three lights and `RoomEnvironment`.
- It starts downloading ~4 s into the load. The `#welcome` section sits directly under the 100 vh hero, so it is
  already inside the 300 px `rootMargin` of `useInView`.
- Mounting it costs a 954 ms frame (771 ms React + 176 ms three).
- Idle in that section, frames average 53 ms against 25 ms in the hero. The three.js rAF callback took 25–54 ms per
  frame. It does stop when off-screen (`frameloop: 'never'`), which is good.

**Options (best first)**
1. **Replace with pre-rendered art.** Use transparent WebP/AVIF renders of the objects with a CSS float animation, or
   one short alpha WebM. This removes 245 KB gzip, all WebGL work and the shader-compile freeze.
2. **Keep the 3D but make it cheaper** (`src/components/three/HeroScene.tsx:52-54`):
   - Load it after `load` plus the first scroll, or in idle time.
   - Use `powerPreference: 'default'` so laptops don't wake the discrete GPU.
   - Drop `antialias` on desktop and cap DPR at 1.5.
   - Switch `MeshPhysicalMaterial` to `MeshStandardMaterial`.
   - Bake the environment map instead of generating `RoomEnvironment` through PMREM at runtime.
   - Render on demand at ~30 fps instead of every frame.
3. **Shrink the chunk.** The R3F entry registers the entire `THREE` namespace, so nothing gets tree-shaken.
   Plain three.js with named imports, or R3F's `extend()` with only the classes used, lets the bundler drop the rest.

**Effort:** option 1 small–medium, option 2 small, option 3 medium.

### 7. Hero video weight and priority

**Evidence.** The intro WebM (2.1 MB, `preload="auto"` in `src/components/hero/HeroVideo.tsx:164`) starts
downloading at ~3.2 s, and the loop video (≈1.1 MB) at ~6.2 s. Together they are most of the ~3.9 MB first load.

**Fix**
- Re-encode: VP9 at a higher CRF, or AV1 with an MP4/H.264 fallback, at 24 fps, no audio track, and a shorter intro.
  Aim for under ~1 MB per file on desktop.
- Use `preload="metadata"` and start the intro after first paint. The preloaded poster already covers the first frame.
- Skip the intro and go straight to the loop when `navigator.connection.saveData` is set, on slow
  `effectiveType`, and on repeat visits (a sessionStorage flag).

**Effort:** small (code), plus re-encoding time.

### 8. Fonts: self-host and trim (render-blocking today)

**Evidence.** `index.html:17-20` loads Google Fonts CSS as a render-blocking stylesheet: 3 families, 7 weights
(Caveat 600; Inter 400/500/600; Poppins 500/600/700), from two extra hosts.

**Fix**
- Self-host Latin-subset WOFF2 files (for example via `@fontsource`) and `preload` the two that are visible first
  (the heading and body weights). Keep `font-display: swap` and add metric overrides (`size-adjust`,
  `ascent-override`) so the swap does not reflow the page, which would force another ~150 ms recalc.
- Check which weights are actually used, and remove the rest.
- Remove `<link rel="preconnect" href="https://images.unsplash.com">` (`index.html:19`). That host is only used by
  the `og:image` meta tag, which browsers never fetch, so the connection is wasted. Hosting the OG image locally is
  better still.

**Effort:** small.

### 9. Images: right sizes and a responsive `srcset`

**Evidence.** `imgSrcSet()` (`src/lib/img.ts:16`) returns `undefined` for local `/images/*.webp`, so every image
ships at one size. At 1516 px and DPR 1.25:

| Too large (pixels shipped > needed) | Too small (soft on screen) |
|---|---|
| `svc-*.webp` 500–587 px for a **70 px** slot | `ba-grooming-before/after.webp` 615 px for 821 px |
| `prod-*.webp` 615 px for 338 px | `about.webp` 500 px for 652 px |
| `pricing.webp` 500 px for 177 px | (worse on 2× and 3× phones) |
| `hero-puppy.webp` 736 px for 378 px | |

**Fix**
- Generate width variants at build time (for example 160 / 320 / 640 / 960 / 1280, with `sharp` or
  `vite-imagetools`). Emit `srcset` plus accurate `sizes`. Add AVIF with a WebP fallback through `<picture>`.
  Give the 70 px service thumbnails their own ~160 px files.
- The `#welcome` images are still marked `priority` (`fetchPriority="high"`, `decoding="sync"`;
  `src/components/common/Img.tsx:26-27`). Since the cinematic hero was added they are below the fold, so they compete
  with the poster and video. Remove `priority` there.

**Effort:** small for the priority flag; medium for the image pipeline.

### 10. Hostinger server config (`public/.htaccess`)

**Evidence.** The file sets `Expires` for CSS, JS, WebP and video, but:
- there is no rule for HTML, so a cached old `index.html` can point at hashed chunks that a new deploy deleted (blank page);
- there are no compression rules;
- assets are not marked `immutable`.

**Fix (all guarded by `<IfModule>`)**
- `/assets/*` (hashed): `Cache-Control: public, max-age=31536000, immutable`.
- `index.html`: `Cache-Control: no-cache`.
- `mod_deflate` / Brotli for `text/html`, `text/css`, `application/javascript`, `image/svg+xml` and `application/json`.
  Hostinger's LiteSpeed may already compress. Verify after deploy with `curl -I -H "Accept-Encoding: br, gzip" <url>`.
- Also set `VITE_SITE_URL` for production builds (the build currently warns that it is unset).

**Effort:** small.

---

## Priority 3: polish

### 11. Pause off-screen infinite GSAP tweens
**Evidence.** The hero sparkle icon's style was rewritten 239 times during a scroll that spent most of its time far
below the hero. These `repeat: -1` tweens run forever, whether or not they are visible:
- `Hero.tsx:74-77`: ring, two blurred background blobs, sparks
- `AboutSection.tsx:47`: chips
- `ContactSection.tsx:43`: watermark
- `Testimonials.tsx:36`: note
- `CinematicPetHero.tsx:38`: decor

The scene timelines in BathScene, PeekingPets and FooterScene already pause correctly.

**Fix.** Put each into a paused timeline and toggle it with
`ScrollTrigger.create({ trigger, onToggle: s => s.isActive ? tl.resume() : tl.pause() })`. Or turn the simple ones
into CSS `@keyframes` on HTML elements: those run on the compositor at zero main-thread cost, and can reuse
`.scene-paused`.

### 12. Fewer expensive filters
**Evidence**
- 27 elements use `filter: blur`. These are mostly `blur-3xl` blobs: Hero ×2, About ×2, BookingCta ×2, Contact,
  FooterSky ×3, Pricing ×2, Shop, Testimonials. The two hero blobs are also animated forever, and several blobs are
  scrub-parallaxed (115 transform writes each in one scroll).
- 33 elements use `backdrop-filter`. Each one has to re-blur whatever moves behind it on every scrolled frame.

**Fix**
- Replace the blur blobs with `radial-gradient(...)` backgrounds: the same soft glow with no filter.
- Keep `backdrop-blur` for the navbar, dialog, drawer and lightbox. Pricing cards, service tabs, the hero badge and
  the gallery tape can use a semi-opaque solid (`bg-white/85`) instead.
- Navbar (`Navbar.tsx:100`): stop transitioning `backdrop-filter` and `padding`. Padding triggers layout. Fade an
  overlay's `opacity` and use `transform` for the size change.

### 13. Paw trail cost
**Evidence**
- 536 masked `<span>`s.
- In one top-to-bottom scroll: about 1,000 `.on` class toggles and 926 inline `transition-delay` writes
  (`ScrollPawTrail.tsx:110-121`).
- A full text scan of the page on every build.

**Fix**
- Short term: give each print its stagger delay once at build, as a CSS variable or in the markup. Stop writing it
  during scroll. Use a larger stride on phones (fewer prints).
- Longer term: draw each section's prints into one `<canvas>` layer. This keeps the same "behind components" layering
  with a few elements instead of 536, and the per-print class toggles become one canvas draw.

### 14. Drop permanent `will-change`
`.line-mask > span { will-change: transform; }` (`src/styles/index.css:86`) keeps 18 text layers alive for the whole
visit (23 `will-change` elements in total). GSAP already promotes elements while they tween. Remove the permanent
rule: this saves GPU memory and keeps the text crisp.

### 15. Replace `transition-all`
`transition-all` is used on the footer dot, the gallery/pricing/shop carousel dots and the testimonials progress bar.
List the properties instead (`transition-[width,opacity]`, `transition-transform`), so nothing animates layout by
accident.

---

## Suggested order

| Step | Items | Effort |
|---|---|---|
| Quick wins | 1 (scroll listeners), 5 (LCP text), 9 (priority flag only), 8 (Unsplash preconnect), 10, 11, 14, 15 | ≈ half a day |
| Medium | 4 (lazy animation init), 3 (CTA/footer particles), 12 (blobs and backdrop blur), 8 (self-host fonts), 9 (srcset pipeline) | 2–3 days |
| Larger | 6 (three.js replacement or trim), 7 (video re-encode), 13 (canvas paw trail), 2 (`content-visibility`) | 2–4 days |

## How to verify

1. `npm run build && npx vite preview`.
2. Record in Chrome DevTools → Performance, with **CPU 4× slowdown** to approximate a mid-range phone. Then run
   Lighthouse (mobile).
3. Targets:
   - no main-thread task over 200 ms during load;
   - Lighthouse mobile LCP under 2.5 s;
   - CLS stays 0;
   - scroll frames mostly under 16.7 ms on desktop;
   - idle frame time at the CTA and footer close to the hero's.
4. Re-check after each change that ScrollTrigger start and end positions, the reduced-motion path, and the
   paw-trail layering still behave the same.

---

## Status (implemented)

Re-measured against the previous build (`445f641`), the same tab and machine, one build right after the other. The machine was busy with other apps, so treat these numbers as rough.

| Metric | Before | After |
|---|---|---|
| First contentful paint | 3.5 s | 1.9 s |
| `load` event | 5.5 s | 2.2 s |
| Longest frame while the page mounts | 2.5 s | 0.8 s |
| Scripted top-to-bottom scroll: frames drawn | 46 | 146 |
| Same scroll: p50 / p99 frame | 117 / 1933 ms | 67 / 217 ms |
| Same scroll: longest animation frame | 1181 ms | 260 ms |

Done:
- **1** Navbar, active-section and paw trail share one cached scroll position (`subscribeScroll` in `smoothScroll.ts`). Section tops are measured once per refresh, not on every scroll.
- **3** CTA bath scene: half the foam circles and only the large bubbles animate.
- **4** `useGsap` sets sections up when they come near the viewport. An idle queue warms up the rest after `load`. Only the hero, the 404 page and the paw trail start right away.
- **5** Hero copy is no longer hidden with `autoAlpha`, so the largest paint isn't delayed.
- **6** three.js loads after `load` plus idle time. DPR is capped at 1.5 (1.25 on small screens) and the materials are simpler. The chunk is still 927 KB (see below).
- **7** The hero video waits for `load`. Save-Data and 2G connections get the still image.
- **8** Fonts are self-hosted with `@fontsource` (no render-blocking Google Fonts request). The unused Unsplash preconnect is removed.
- **9** Added 320 px and 160 px WebP variants with `srcset` from `src/data/imageWidths.ts`. Removed `priority` from images below the fold, and set `decoding="async"` everywhere.
- **10** `.htaccess`: one-year immutable caching for hashed assets, `no-cache` for HTML, and gzip/brotli compression.
- **11** Endless GSAP tweens pause off-screen (`whileVisible`).
- **12** `blur-3xl` glow blobs are now radial gradients (`.glow`). `backdrop-filter` stays only on the navbar, dialogs, drawer and lightbox.
- **13** The paw trail only writes `transition-delay` when the value changes. Its first build waits until the page is idle.
- **14** Removed the permanent `will-change` from `.line-mask`.
- **15** Replaced `transition-all` with only the properties that change.

- **2** `content-visibility: auto` on the large sections and the footer (`.cv`, `src/animations/contentVisibility.ts`). It's switched on only after the page has been laid out, and off while ScrollTrigger re-measures, so section heights, anchor jumps and trigger positions stay exact (checked: identical page height and section tops with it on and off, before and after a resize). A page-wide style update went from 330 ms to 110 ms.
- **8** Fallback fonts are sized to match Inter and Poppins (`size-adjust` and ascent overrides), so text barely moves when the web fonts swap in.

Looked at and left out:
- **AVIF images.** At the quality needed to keep fur detail (crf 18), files were only about a third smaller than the WebP versions, and AVIF takes longer to decode. Not worth it for lazy-loaded photos.
- **Tree-shaking three.js.** React Three Fiber imports the whole THREE namespace, so the chunk can't shrink without replacing the library. It already loads after the page.
- **The paw trail canvas rewrite.** With `content-visibility` the off-screen prints no longer cost style work, so the remaining gain is small.
- **Re-encoding the hero videos.** They are already about 1.8 Mbps.
- **Undersized images.** A few source photos are smaller than they're displayed. Sharper versions need better originals.
