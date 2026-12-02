# Hackabull — Project Rules

Official website for **Hackabull**, SHPE USF's spring hackathon. Built by the
SHPE USF Tech Web Dev team. These rules come from a review of the HackJam 26
site (fall 2026): keep what worked there, fix what didn't.

> Fill in when known: event date, venue, registration URL, theme, MLH status.

## Priorities (in order)

1. **Essentials first.** Date, location, Apply, and FAQ must be reachable in one
   tap from the first screen, with no gate, intro, or scroll in the way.
2. **Fast on a phone.** Most visitors arrive from a shared link on mobile data
   or campus Wi-Fi.
3. **Accessible.** Every animation has a reduced-motion version; everything
   works with a keyboard.
4. **Memorable.** One strong visual concept carried through the whole page.
   Spectacle wraps around the essentials; it never replaces them.

## Stack

- **Next.js (App Router), static output, deployed on Vercel.** The site should
  prerender as fully static (`○` in `next build`). No server, database, or
  accounts on this site. Registration lives on its own platform.
- **This Next.js version may differ from your training data.** Read the relevant
  guide in `node_modules/next/dist/docs/` before writing Next.js code, and
  follow deprecation notices.
- **Tailwind CSS v4** for styling. **`next/font`** for every font (no `<link>`
  to Google Fonts).
- **One animation library: GSAP** (with ScrollTrigger), registered once in
  `src/lib/gsap.ts`. Do not add Framer Motion or another library alongside it
  without a team decision.
- **shadcn/ui** components are copied in with `npx shadcn@latest add …`. Never
  install `shadcn` as a dependency; it's a CLI.
- Build tools, linters, and type packages go in `devDependencies`.

## Content

- All event content lives in **`src/config/site.ts`**: dates, links, tracks,
  schedule, sponsors, judges, team, FAQ. Components read from it; they never
  hard-code event facts.
- Adding a judge, sponsor, or FAQ entry should be a one-file change that a
  non-developer can make.
- Empty optional fields (role, photo, social link) must hide their line in the
  UI rather than render a blank or "TBA".

## Performance budget

- **First screen under 1 MB total** (HTML + CSS + JS + images + fonts).
  Measure it; don't guess.
- Use **`next/image`** with a correct `sizes` prop for every raster image. Plain
  `<img>` only where `next/image` can't work, with a comment saying why.
- **No large animated GIF/WebP.** Use short, muted, looping MP4/WebM
  (`playsInline`, `preload="metadata"`, with a poster image) for anything over
  ~200 KB.
- Convert team/judge photos to WebP or AVIF at ≤640px wide before committing.
- Lazy-load anything below the fold. Heavy effects (WebGL, canvas) mount only
  when near the viewport, pause when off-screen, and release their resources
  on unmount. Browsers cap WebGL contexts at about 16.
- Default to Server Components. Add `"use client"` only to the component that
  needs interactivity, not to whole sections.

## Animation and accessibility

- Every animation ships with its reduced-motion behavior **in the same PR**.
  Use `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)` /
  `(reduce)`. Under reduced motion, content must still be reachable. A frozen
  marquee hiding most of its items is a bug; swap it for a scroll rail.
- Scroll-driven set-pieces: scroll position is the single source of truth.
  Call `ScrollTrigger.refresh()` after layout changes.
- Any intro or splash screen:
  - shows only on the first visit (remember it in `localStorage`)
  - has a visible **Skip** control and works from the keyboard
  - shows the date and Apply link on the intro itself
  - never locks scrolling for longer than the intro runs
- Text over animated or gradient backgrounds must meet WCAG AA contrast.
- Pixel and display fonts are for headings only; body text uses a readable font.
- External links: `target="_blank" rel="noopener noreferrer"`.
- Images need real `alt` text; decorative images get `alt=""` and `aria-hidden`.
- Test at 390px wide before merging layout changes. Don't size things in `vw`
  when they're spaced in `vh` (or the reverse) without checking a phone.

## SEO and sharing (required before launch)

- `metadata` in `src/app/layout.tsx` with `metadataBase`, `title`,
  `description`, `openGraph`, and `twitter`.
- An Open Graph image (`src/app/opengraph-image.*`, 1200×630) showing the
  event name, date, and theme.
- `src/app/sitemap.ts` and `src/app/robots.ts`.
- JSON-LD `Event` structured data (name, startDate, endDate, location,
  organizer, url).
- Check previews in Discord, iMessage, and LinkedIn before announcing.

## Security

- Set headers in `next.config.ts` (or `vercel.ts`): Content-Security-Policy,
  `frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `X-Content-Type-Options: nosniff`, `Permissions-Policy`. Update the CSP
  whenever a new third-party script or embed is added.
- Never commit secrets. `.env*` stays in `.gitignore`. Only expose values
  through `NEXT_PUBLIC_` when they're safe to be public.
- `npm audit --omit=dev` must be clean of high and critical issues before
  launch. Keep Next.js on its latest patch release.
- Don't add forms that collect personal data here; link to the registration
  platform.

## Event-day mode

Plan these from the start, not the night before:

- Schedule, with the current block highlighted from the event's time zone
  (America/New_York)
- A "happening now" banner
- Discord and Wi-Fi info, venue map, parking
- Submission link and deadline, judging info
- MLH trust badge and Code of Conduct link (if an MLH Member Event)

## Repo and workflow

- Branch off `main`, open a PR, and get one review before merging.
- CI (GitHub Actions) on every PR: `npm ci`, `npm run lint`, `npm run build`,
  `npm audit --omit=dev --audit-level=high`.
- Keep the README current: how to run the site, where content lives, and how
  to add a judge, sponsor, or FAQ entry.
- Delete what's unused: template SVGs, empty folders, old assets.
  `.DS_Store` stays in `.gitignore`.
- Split global CSS by feature once it passes about 300 lines. Keep keyframes
  next to the feature that uses them.
- Comments explain **why**, not what, especially for animation timing and
  layout workarounds.
- Log notable changes in the Changelog below: date, files, and the reason.

## Launch checklist

- [ ] Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95
- [ ] First screen under 1 MB
- [ ] Tested on a real iPhone and Android, portrait and landscape
- [ ] Tested with reduced motion on
- [ ] Keyboard-only walkthrough
- [ ] Date, location, Apply visible without a gate or scrolling
- [ ] OG preview checked in Discord, iMessage, LinkedIn
- [ ] sitemap.xml, robots.txt, JSON-LD Event present
- [ ] Security headers verified
- [ ] `npm audit --omit=dev` clean; Next.js on latest patch
- [ ] All external links work
- [ ] No unused assets or template files

## Changelog

<!-- Newest first. ### YYYY-MM-DD — Short title, then bullets: file — what and why. -->

### 2026-12-02 — Hero: Code of Conduct + contact, and a real mobile fit

- `src/config/site.ts` — `socials.email` is now `hackabull.dev@gmail.com` (was
  a PLACEHOLDER). It feeds the hero's contact link.
- `Hero.tsx`, `HeroStage.tsx` (new `HeroLink` type, `links` prop) — a row under
  "March 27–28" with the MLH Code of Conduct and the contact address. Each link
  drops out when its `site.ts` value is empty. Labelled "MLH Code of Conduct"
  with no MLH badge: `mlh.isMemberEvent` is still false, so nothing may imply
  membership. Add the trust badge when that flips.
- `HeroScene.tsx` — the row joins the GSAP load-in (last, at 1.15 s) and the
  CSS hidden start state, so it behaves like the rest of the lockup.
- `hero-scene.css`:
  - **Named containers (`hero` / `title`).** Rules for elements *inside*
    `.hb-title` were querying `.hb-title` itself, an `inline-size` container
    that cannot answer `max-aspect-ratio` or `max-height`, so the portrait
    venue-stacking and font-size rules had silently never applied. They ask
    the hero by name now.
  - The venue line also stacks on short landscape; at 48% of a sideways phone
    the one-line form was wider than its box.
  - Fixed `rem` floors on nowrap lines became `clamp()`: at 320px the title box
    is 288px and a 1rem floor pushed text past the screen edge.
  - `height: 100dvh` (svh fallback) and `min-height: min(20rem, 100svh)`, so
    the hero is exactly one screen and a short landscape phone never scrolls.
  - `env(safe-area-inset-*)` on the lockup and logo; `viewportFit: "cover"` in
    `layout.tsx` makes those resolve.
  - Links use `--hb-sandstone`, matching SPRING 2027 and the days, with a
    bigger tap target on coarse pointers.
- Verified with real device emulation (CDP, not a resized desktop window) at
  320/390/412/430 portrait, 568x320 and 844x390 landscape, iPad and desktop,
  in both motion modes: hero fills the viewport exactly, no scrolling in
  either axis, lockup inside the viewport everywhere.
- **Known issue:** the date block (days + links) does not meet WCAG AA over
  the sky — measured 1.4:1–2.9:1 against the brightest 5% of what sits behind
  it. This predates the links (the days line has the same colour and spot);
  no text colour fixes it, because white only reaches 3.1:1 there. It needs a
  darker backdrop behind the block, which is a design call.

### 2026-12-02 — Hackabull VIII, torito favicon, hero-only page

- `src/config/site.ts` — `name` is now "Hackabull VIII". It flows to the tab
  title, OG/Twitter cards, JSON-LD `Event.name` and the hero's screen-reader
  title. The painted hero artwork (`public/hero/title-hackabull.webp`) still
  reads HACKABULL; it needs a re-export to show the numeral.
- `src/app/icon.png`, `apple-icon.png`, `favicon.ico`, `public/brand/torito.png`
  — the SHPE tech torito replaces the placeholder icons. Alpha-trimmed and
  re-squared from the 2000x2000 source so the cow fills the tab icon.
- `src/app/page.tsx` — placeholder site: the hero is the whole page. About,
  Tracks, Schedule, Sponsors, Judges, Team, FAQ and Footer are no longer
  rendered (their `site.ts` content is still PLACEHOLDER) but the components
  are kept. Bring them back, with Apply on the first screen, before launch.

### 2026-12-02 — Hero: easier to read on phones

- `HeroStage.tsx`, `hero-scene.css`, `Hero.tsx` — portrait phones only:
  - a soft dark shade over the top of the sky behind the title, holding its
    strength past the dates and fading out before the castle (the castle and
    grass draw above it);
  - "SHPE USF · Tampa, FL" over "University of South Florida", two
    right-aligned lines, so they can be 16px instead of 14px;
  - SPRING 2027 and the days enlarged (about 26 -> 30px and 14 -> 16px at
    390px wide) and in the castle's sunlit stone (#e8b878), which reads on the
    shade; bigger screens keep the shaded tone.
  Desktop is unchanged.

### 2026-12-02 — Event dates and organizer in the hero

- `src/config/site.ts` — real dates: March 27–28, 2027 (`display`, new `days`,
  `start`/`end`; the hours are still placeholders). Feeds the hero, OG image
  and JSON-LD.
- `Hero.tsx`, `HeroStage.tsx`, `hero-scene.css`, `HeroScene.tsx` — top line is
  now "SHPE USF · University of South Florida · Tampa, FL" (organizer from
  `site.ts`), splitting after SHPE USF on portrait phones so it fits. New
  "March 27–28" line under SPRING 2027, both in the castle's shaded sandstone
  (#b97a3c, dark enough to read over clouds). No icons. The days line is part
  of the load-in.

### 2026-12-02 — Hero: logo, text subtitle, no sound

- `hero-scene/scene.ts`, `HeroScene.tsx` — a cancelled scene now bails before
  touching the canvases. React's dev double-mount made the stale run call
  `loseContext()` on the live run's shared WebGL context, freezing the hero.
- `hero-scene/HeroStage.tsx`, `hero-scene.css`, `src/app/layout.tsx` — the
  2027 artwork is replaced by "SPRING 2027" and the venue as text under
  HACKABULL (Cinzel 700 via next/font), read from `site.ts` (new `date.season`)
  so the year never needs new artwork.
- `public/brand/logo.webp`, `site.ts` (`logo`) — bull logo top-left. Cleaned up
  from a photo of the draft; swap for the designer's export at the same path.
- Removed the ambient sound (button, `ambience.ts`, `ambience.mp3`) and
  `title-2027.webp`: the team decided against them.
- `Hero.tsx`, `HeroStage.tsx`, `hero-scene.css` — title lockup right-aligned to
  the face of the last L in HACKABULL: venue above, SPRING 2027 below, both
  white to match the artwork, with equal letter-to-letter gaps.
- `HeroScene.tsx`, `hero-scene.css` — GSAP load-in: a haze clears off the scene,
  then venue, HACKABULL and SPRING 2027 rise in (~2 s); the logo fades in with
  the haze. The hidden
  start state is CSS-only under `(prefers-reduced-motion: no-preference) and
  (scripting: enabled)`, so reduced-motion and no-JS visitors see the finished
  hero at once, and a 3.5 s CSS fallback reveals it if the script fails. The date /
  Apply card was removed for this placeholder look. **Apply is no longer on the
  first screen (priority #1); restore it before launch.**

### 2026-12-01 — Placeholder hero: animated castle scene

- `src/components/effects/hero-scene/*` — painted castle scene split into layers
  (sky, landscape, castle, grass, title, birds) on a 1920 x 1080 stage. Static
  `next/image` layers paint first and are the reduced-motion version; one client
  component animates them (WebGL cloud drift and wind, GSAP-ticked bird flock,
  opt-in ambient sound). All positions and speeds live in `config.ts`.
- `src/components/sections/Hero.tsx` — hero now renders on the scene; date,
  venue and Apply stay on the first screen in a dark glass card for contrast.
- `src/app/globals.css` — imports `hero-scene.css`. It is plain CSS, not a CSS
  Module, because the Tailwind loader rule in `next.config.ts` strips CSS Module
  class names.
- `public/hero/*` — layer artwork (WebP), bird sprite, ambience loop. First
  screen measured at ~540 KB on desktop and phone (budget: 1 MB).
