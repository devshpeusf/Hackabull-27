import type { CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { heroScene, type StageLayer } from "./config";
import { HeroScene } from "./HeroScene";

/**
 * Server-rendered shell of the hero: every layer of the painting as a regular
 * next/image, stacked on a 1920 x 1080 stage that covers the section, plus the
 * HACKABULL / 2027 title. This is the complete static hero, so it paints before
 * any JS runs, and it is what reduced-motion visitors see. HeroScene animates
 * the same images on top once the page is interactive.
 *
 * Layout values all come from ./config.ts.
 */

// The stage is wider than the screen when the screen is taller than 16:9
// (it covers by height), so request images for the stage width, not 100vw.
const STAGE_SIZES = "(max-aspect-ratio: 16/9) 178vh, 100vw";

/** One entry in the row of essentials under the dates. */
export type HeroLink = {
  label: string;
  href: string;
  /** Opens in a new tab with rel="noopener noreferrer"; false for mailto:. */
  external: boolean;
};

function StageImage({
  name,
  layer,
  front,
  important,
}: {
  name: keyof typeof heroScene.layers;
  layer: StageLayer;
  front?: boolean;
  important?: boolean;
}) {
  const box = {
    "--x": layer.x,
    "--y": layer.y,
    "--w": layer.width,
    "--h": layer.height,
  } as CSSProperties;
  return (
    <div
      data-hero-layer={name}
      className={cn("hb-layer", "hb-animated", front ? "hb-front" : "hb-back")}
      style={box}
    >
      <Image
        src={layer.src}
        alt=""
        aria-hidden="true"
        fill
        sizes={STAGE_SIZES}
        loading="eager"
        fetchPriority={important ? "high" : "auto"}
      />
    </div>
  );
}

export function HeroStage({
  titleText,
  subtitle,
  kicker,
  tagline,
  dates,
  links,
  logo,
}: {
  titleText: string;
  /** Line under HACKABULL, e.g. "Spring 2027"; empty hides it. */
  subtitle: string;
  /** Leads the line above the title, e.g. "SHPE USF"; empty hides it. */
  kicker: string;
  /** The rest of the line above the title, e.g. [venue name, "Tampa, FL"].
   *  Parts sit on one line on wide screens and stack on portrait phones. */
  tagline: string[];
  /** One line under "Spring 2027", e.g. "March 27–28"; empty hides it. */
  dates: string;
  /** Code of Conduct and contact, under the dates; an empty array hides the row. */
  links: HeroLink[];
  /** Top-left corner mark; empty src hides it. */
  logo: { src: string; alt: string };
}) {
  const { stage, layers, title } = heroScene;
  // "SHPE USF · University of South Florida · Tampa, FL", dropping empties.
  const parts = [kicker, ...tagline].filter(Boolean);
  const p = title.placement;
  const pp = title.placementPortrait;
  const ps = title.placementShort;
  const vars = {
    "--hero-focus-x": stage.focus.x,
    "--hero-focus-y": stage.focus.y,
    "--hero-focus-x-portrait": stage.focusPortrait.x,
    "--hero-focus-y-portrait": stage.focusPortrait.y,
    "--title-right": p.right,
    "--title-top": p.top,
    "--title-width": p.width,
    "--title-right-portrait": pp.right,
    "--title-top-portrait": pp.top,
    "--title-width-portrait": pp.width,
    "--title-right-short": ps.right,
    "--title-top-short": ps.top,
    "--title-width-short": ps.width,
  } as CSSProperties;

  return (
    <section id="hero" data-hero className="hb-hero" style={vars}>
      <div data-hero-stage className="hb-stage">
        <StageImage name="sky" layer={layers.sky} important />
        <StageImage name="landscape" layer={layers.landscape} important />
        <StageImage name="castle" layer={layers.castle} front />
        <StageImage name="grass" layer={layers.grass} front />
      </div>

      {/* Title lockup, right-aligned: organizer + venue, HACKABULL, season +
          year, the days, then the Code of Conduct and contact links.
          The artwork is the visible HACKABULL; the heading's real text is the
          sr-only span. */}
      {/* Phones only: soft shade behind the title for legibility. */}
      <div className="hb-scrim" aria-hidden="true" />

      <div className="hb-title">
        {parts.length ? (
          <p className="hb-title-tagline hb-title-venue">
            {parts.map((part, i) => (
              <span key={part} className="hb-title-part">
                {part}
                {i < parts.length - 1 ? <span className="hb-title-sep"> ·</span> : null}
              </span>
            ))}
          </p>
        ) : null}
        <h1 className="hb-title-heading">
          <span className="sr-only">{titleText}</span>
          <Image
            className="hb-title-word"
            src={title.word.src}
            width={title.word.width}
            height={title.word.height}
            alt=""
            aria-hidden="true"
            sizes="(max-aspect-ratio: 4/5) 90vw, 54vw"
            loading="eager"
          />
          {/* Already in the sr-only text above, so hidden from screen readers. */}
          {subtitle ? (
            <span className="hb-title-subtitle" aria-hidden="true">
              {subtitle}
            </span>
          ) : null}
        </h1>
        {dates ? (
          <p className="hb-title-tagline hb-title-dates">
            {dates}
          </p>
        ) : null}
        {links.length ? (
          <p className="hb-title-links">
            {links.map((link, i) => (
              <span key={link.href} className="hb-title-part">
                <a
                  className="hb-title-link"
                  href={link.href}
                  {...(link.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {link.label}
                </a>
                {i < links.length - 1 ? (
                  <span className="hb-title-sep" aria-hidden="true">
                    {" \u00b7"}
                  </span>
                ) : null}
              </span>
            ))}
          </p>
        ) : null}
      </div>

      {logo.src ? (
        <div className="hb-content">
          <Image
            className="hb-logo"
            src={logo.src}
            alt={logo.alt}
            width={256}
            height={256}
            sizes="(max-aspect-ratio: 4/5) 44px, 56px"
            loading="eager"
          />
        </div>
      ) : null}

      {/* Morning haze that clears on load; see .hb-veil in hero-scene.css. */}
      <div className="hb-veil" aria-hidden="true" />

      <HeroScene />
    </section>
  );
}
