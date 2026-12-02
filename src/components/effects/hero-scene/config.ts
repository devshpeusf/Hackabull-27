/**
 * Every adjustable part of the hero scene lives here: where each layer sits,
 * how big the title is, how fast the clouds drift, how hard the wind blows.
 * Moving or resizing a piece of the hero is a one-file change.
 *
 * HOW THE LAYOUT WORKS
 * The painting is split into layers drawn on a 1920 x 1080 "stage". The stage
 * is scaled to cover the hero like `object-fit: cover`, so `x`, `y`, `width`
 * and `height` below are in stage pixels, not screen pixels. Back to front:
 *
 *   sky -> landscape -> title -> birds -> castle -> grass
 *
 * The title is not on the stage. It is placed in % of the hero, with its own
 * layout for portrait phones, because the stage gets cropped on narrow screens
 * and the title has to stay readable there.
 *
 * Every image here is also the static version of the hero: it paints first, it
 * is what visitors with reduced motion see, and it is what shows if WebGL is
 * unavailable. The animation takes over the same images once they load.
 */

export type StageLayer = {
  /** File in /public. */
  src: string;
  /** Position and size on the 1920 x 1080 stage. */
  x: number;
  y: number;
  width: number;
  height: number;
};

export type TitlePlacement = {
  /** Distance from the hero's right edge, as a CSS length or %. */
  right: string;
  /** Distance from the hero's top edge, as a CSS length or %. */
  top: string;
  /** Width of the HACKABULL artwork, as % of the hero width. */
  width: string;
};

export const heroScene = {
  stage: {
    width: 1920,
    height: 1080,
    /**
     * Which part of the stage stays in view when the screen's shape crops it:
     * 0 = left / top edge, 1 = right / bottom edge. y = 1 keeps the grass and
     * hills on screen and crops the sky instead.
     */
    focus: { x: 0.5, y: 1 },
    /** Portrait phones see about a quarter of the width; keep the castle in it. */
    focusPortrait: { x: 0.2, y: 1 },
  },

  layers: {
    /** Seamless cloud strip. Its left and right edges match, so it can wrap. */
    sky: { src: "/hero/sky.webp", x: 0, y: 0, width: 1920, height: 760 },
    /** Mountains, valley and hills. Transparent where the sky shows through. */
    landscape: { src: "/hero/landscape.webp", x: 0, y: 0, width: 1920, height: 1080 },
    /**
     * Castle and its hillside, drawn above the birds so they fly behind it.
     * It shares the hillside with `landscape`, so move the two together.
     */
    castle: { src: "/hero/castle.webp", x: 0, y: 0, width: 1920, height: 1080 },
    /** Wild grass across the very front. */
    grass: { src: "/hero/grass.webp", x: 0, y: 0, width: 1920, height: 1080 },
  } satisfies Record<string, StageLayer>,

  title: {
    word: { src: "/hero/title-hackabull.webp", width: 1400, height: 245 },
    /** Landscape screens: in the open sky to the right of the castle. */
    placement: { right: "8%", top: "18%", width: "54%" } satisfies TitlePlacement,
    /** Portrait phones: across the top, above the castle. */
    placementPortrait: { right: "5%", top: "10%", width: "90%" } satisfies TitlePlacement,
    /** Short landscape screens (phones turned sideways): smaller, so the whole lockup fits. */
    placementShort: { right: "4%", top: "7%", width: "48%" } satisfies TitlePlacement,
  },

  motion: {
    /** Seconds for the clouds to drift one full stage width (left to right). */
    cloudLoopSeconds: 40,
    /** Seconds before the wind gusts repeat. Keep it a divisor of cloudLoopSeconds. */
    windLoopSeconds: 20,
    /** How far the front grass bends in a gust, in stage pixels at the tips. */
    grassBend: 26,
    /** How much the bushes and leaves rustle. 0 turns it off. */
    leafRustle: 2.7,
    /** Where the grass stalks start on the grass layer (y in stage px); they bend from the bottom up. */
    grassTop: 450,
    /** Below this y (stage px) the castle layer's bushes rustle; above it are the stone walls. */
    castleFoliageTop: 560,
  },

  birds: {
    enabled: true,
    /** 10-frame flap sprite, each frame 100 x 100. */
    src: "/hero/birds.svg",
    perFlock: 7,
    /** A new flock enters every this many seconds. */
    everySeconds: 10,
    /** Bird size; 0.36 matches the approved design. */
    wingspan: 0.36,
  },
} as const;

export type HeroSceneConfig = typeof heroScene;
