# Hackabull

The official website for **Hackabull**, SHPE USF's spring hackathon at the
University of South Florida. One static page, deployed on Vercel.

Project rules live in [`CLAUDE.md`](./CLAUDE.md) — read it before contributing.
It carries over the lessons from the HackJam 26 site (performance budget,
accessibility, animation, SEO, security, and the launch checklist).

## Stack

- Next.js (App Router) with TypeScript, prerendered as fully static
- Tailwind CSS v4, fonts through `next/font`
- GSAP (ScrollTrigger + ScrollToPlugin) as the only animation library,
  registered once in `src/lib/gsap.ts`
- shadcn/ui components copied in with the CLI when needed (never a dependency)
- Vercel Web Analytics and Speed Insights

## Running it locally

```bash
nvm use          # Node version is pinned in .nvmrc
npm install
npm run dev      # http://localhost:3000
```

Other scripts:

```bash
npm run lint     # ESLint
npm run build    # production build; the home route must report ○ (Static)
npm start        # serve the production build
```

## Where the content lives

**All event facts live in [`src/config/site.ts`](./src/config/site.ts)** —
dates, venue, registration link, tracks, schedule, sponsors, judges, team, and
FAQ. Components read from `siteConfig` and never hard-code event facts, so
updating the site is a one-file change.

Anything not yet decided is marked `PLACEHOLDER` in the value itself. Search
for that word to see what still needs filling in.

### Change the hero scene

The first screen's painted castle scene (layers, title, clouds, wind, birds)
is set up in
[`src/components/effects/hero-scene/config.ts`](./src/components/effects/hero-scene/config.ts).
Moving or resizing a layer or the HACKABULL title is a one-file change
there. Its [README](./src/components/effects/hero-scene/README.md) explains
each setting and how to swap the artwork.

### Add a judge

1. Save the headshot as `public/judges/first-last.webp` (see image rules below).
2. Add an entry to `judges` in `src/config/site.ts`:

```ts
{
  name: "First Last",
  role: "Title, Company",            // "" hides the line
  photo: "/judges/first-last.webp",  // "" hides the photo
  socials: { linkedin: "https://www.linkedin.com/in/…" },
}
```

### Add a sponsor

1. Save the logo as `public/sponsors/company.webp`.
2. Add an entry to `sponsors`:

```ts
{ name: "Company", logo: "/sponsors/company.webp", url: "https://…", tier: "gold" }
```

Tiers: `platinum`, `gold`, `silver`, `community`.

### Add a team member

1. Save the photo as `public/team/first-last.webp`.
2. Add an entry to `team` with `name`, `role`, `team` (committee), `photo`, and
   `linkedin`.

### Add an FAQ entry

Append to `faq`:

```ts
{ question: "…?", answer: "…" }
```

Empty optional fields (role, photo, social link) hide their line in the UI —
they never render a blank or "TBA".

## Images

- Convert headshots and logos to **WebP or AVIF**, **max 640px wide**, before
  committing. Full-width art can go up to 1920px.
- Put them under `public/team`, `public/judges`, `public/sponsors`, or
  `public/brand`.
- Render raster images with `next/image` and a correct `sizes` prop. Plain
  `<img>` only where `next/image` can't work, with a comment explaining why.
- No large animated GIF/WebP. Anything over ~200 KB of motion becomes a short,
  muted, looping MP4/WebM with `playsInline`, `preload="metadata"`, and a
  poster image.
- The first screen must stay under 1 MB total — measure it, don't guess.

## Deploys

- **Previews:** every pull request gets a Vercel preview URL. Check it on a
  phone before asking for review.
- **Production:** merging to `main` deploys to production.
- CI runs on every PR and on pushes to `main`: `npm ci`, `npm run lint`,
  `npm run build`, and `npm audit --omit=dev --audit-level=high`
  (`.github/workflows/ci.yml`).

Branch off `main`, open a PR, and get one review before merging.

## Project layout

```
src/
  app/
    layout.tsx            fonts, metadata, JSON-LD Event, Analytics
    page.tsx              composes the sections
    globals.css           Tailwind, theme tokens, shared utilities
    opengraph-image.tsx   1200×630 share card
    sitemap.ts robots.ts  SEO routes
  components/
    sections/             one file per page section
    ui/                   shadcn/ui components and small primitives
    effects/              animation and canvas pieces
  config/site.ts          all event content
  lib/
    gsap.ts               GSAP + plugins, registered once
    structured-data.ts    JSON-LD built from siteConfig
    utils.ts              cn()
public/
  team/ judges/ sponsors/ brand/
```

Adding a shadcn/ui component:

```bash
npx shadcn@latest add button
```

`shadcn` is a CLI — never add it to `package.json`.
