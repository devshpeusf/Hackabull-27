# Hero scene (placeholder)

The first screen: a painted castle on a hill, clouds drifting across the sky,
wind moving the grass and bushes, a flock of gulls flying off behind the
castle, and the HACKABULL title: "SHPE USF · venue" above it, SPRING 2027 and
the days ("March 27–28") under it. Those lines are text read from
`src/config/site.ts` (`organizer.name`, the venue, `date.season`, the year of
`date.start`, `date.days`), so they never need new artwork.

The date, venue and Apply button on top of it come from `src/config/site.ts`
like everything else (see `src/components/sections/Hero.tsx`).

## Files

| File | What it is |
| --- | --- |
| `config.ts` | **Every adjustable value.** Layer positions, title size and placement, cloud speed, wind strength, birds. |
| `HeroStage.tsx` | Server Component. The whole static hero: each layer as a `next/image` on a 1920 x 1080 stage, plus the title. |
| `HeroScene.tsx` | The only client component. Two WebGL canvases and the bird layer. |
| `scene.ts` | Animation set-up and loop (runs on `gsap.ticker`), pausing, resizing, clean-up. |
| `shaders.ts` | Cloud drift, grass sway and leaf rustle. |
| `birds.ts` | Bird flight model (perspective, banking on turns, flap-and-glide). |
| `hero-scene.css` | How the layers stack and scale. Imported from `src/app/globals.css`. |

Assets live in `public/hero/`:

| Asset | Size on the stage | Notes |
| --- | --- | --- |
| `sky.webp` | 1920 x 760 | Seamless left to right, so it can wrap while it drifts. |
| `landscape.webp` | 1920 x 1080 | Mountains, valley, hills. Transparent where the sky shows. |
| `castle.webp` | 1920 x 1080 | Castle and its hillside, drawn in front of the birds. |
| `grass.webp` | 1920 x 1080 | Wild grass along the bottom. |
| `title-hackabull.webp` | 1400 x 245 | White, cloudy 3D wordmark. |
| `birds.svg` | 1000 x 100 | 10-frame wing-flap sprite. |

## Moving things around

All of it is in `config.ts`.

**Move or resize the title.** Edit `title.placement` (laptops and desktops),
`title.placementPortrait` (phones held upright) or `title.placementShort`
(phones turned sideways). `right` and `top` are distances from the hero's
edges; `width` is the HACKABULL artwork's width as a % of the hero.

```ts
placement: { right: "12%", top: "16%", width: "40%" },
```

**Restyle the text lines.** They're `.hb-title-venue` (top line),
`.hb-title-subtitle` (SPRING 2027) and `.hb-title-dates` in `hero-scene.css`;
colours are `--hb-title-ink` and `--hb-sandstone` on `.hb-title`. They're sized in `cqw` (% of the HACKABULL
artwork's width), so they stay locked to the title at any screen size.

**Move a scene layer.** `x` and `y` are stage pixels on the 1920 x 1080 stage.
The castle and the landscape share the hillside, so move them together.

```ts
castle: { src: "/hero/castle.webp", x: -60, y: 0, width: 1920, height: 1080 },
landscape: { src: "/hero/landscape.webp", x: -60, y: 0, width: 1920, height: 1080 },
```

**Choose what stays on screen when it's cropped.** `stage.focus` (0 to 1 on each
axis) picks which part of the painting stays visible when the screen's shape
crops it. `focusPortrait` does the same for phones held upright, and is set so
the castle stays in view.

**Tune the motion.**
- `motion.cloudLoopSeconds`: time for the clouds to cross the sky (higher is slower).
- `motion.grassBend`: how far the grass bends.
- `motion.leafRustle`: how much the bushes rustle (0 turns it off).
- `birds.perFlock` and `birds.everySeconds`: how many birds and how often.
- `birds.wingspan`: bird size.
- `birds.enabled`: turn the birds off.

## Replacing the artwork

- **Scene layers.** Export each one at 1920 x 1080 (sky: 1920 x 760) with a
  transparent background, aligned to the same canvas so they stack exactly. Keep
  the file names, or change `src` in `config.ts`.
- **Sky.** Its left and right edges must match, because it wraps.
- **Title.** Export with a transparent background, then update `width` and
  `height` in `config.ts`.

## How it behaves

- **Static first.** `HeroStage` renders the complete picture as normal
  `next/image` layers, so the hero paints before any JavaScript runs. The
  animation then reuses those same images as WebGL textures (no second
  download) and takes over on a frame that matches them exactly; the wind then
  eases in.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, the animation never
  starts (`gsap.matchMedia`). Visitors get the still painting with the title,
  date, venue and Apply; there are no birds.
- **No WebGL.** If WebGL is unavailable or an image fails to load, the static
  hero simply stays.
- **Off screen.** The loop pauses when the hero scrolls out of view or the tab
  is hidden, and both WebGL contexts are released on unmount.
- **Budget.** Measured on a production build, the first screen is about
  540 KB in total (HTML, JS, CSS, fonts and all hero images, served as AVIF by
  `next/image`). That covers desktop 1440 x 900, laptop 1280 x 720 and phone
  390 x 844.
