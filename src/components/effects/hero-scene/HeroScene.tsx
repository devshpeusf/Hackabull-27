"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { createHeroScene, type HeroSceneController } from "./scene";

/**
 * The only client-side part of the hero: two WebGL canvases (sky + landscape
 * behind the birds, castle + grass in front of them) and the bird layer.
 * Everything it animates is already on screen as static images
 * from HeroStage, so it can load late, fail, or be skipped without the hero
 * ever looking broken.
 */
/**
 * Load-in: the haze clears off the painting, then the venue, HACKABULL,
 * SPRING 2027, the days and the links rise out of a slight blur one after
 * another. The logo simply
 * fades in with the scene, in step with the haze.
 * The start state (hidden lines, haze on) is set in CSS so nothing flashes
 * before this runs. Waits briefly for the painting to decode so the haze
 * reveals the scene rather than a half-loaded one, but never longer than
 * 700 ms: the date and venue must not wait on images.
 */
function playIntro(hero: HTMLElement, cancelled: () => boolean) {
  const q = <T extends Element>(sel: string) => hero.querySelector<T>(sel);
  const veil = q<HTMLElement>(".hb-veil");
  const tagline = q<HTMLElement>(".hb-title-tagline");
  const word = q<HTMLElement>(".hb-title-word");
  const subtitle = q<HTMLElement>(".hb-title-subtitle");
  const dates = q<HTMLElement>(".hb-title-dates");
  const links = q<HTMLElement>(".hb-title-links");
  const logo = q<HTMLElement>(".hb-logo");
  const lines = [tagline, word, subtitle, dates, links, logo].filter(
    (el): el is HTMLElement => !!el,
  );

  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.out" },
    onComplete() {
      // Flag first, then drop GSAP's inline styles: the CSS start state only
      // applies while the flag is missing, so nothing blinks back to hidden.
      hero.dataset.introDone = "";
      gsap.set([veil, ...lines], { clearProps: "all" });
    },
  });
  if (veil) tl.to(veil, { opacity: 0, duration: 1.4, ease: "power2.inOut" }, 0);
  // Plain fade, same timing and ease as the haze, so it arrives with the site.
  if (logo) tl.to(logo, { opacity: 1, duration: 1.4, ease: "power2.inOut" }, 0);
  if (tagline) {
    tl.fromTo(
      tagline,
      { y: 14, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9 },
      0.35,
    );
  }
  if (word) {
    tl.fromTo(
      word,
      { y: 26, scale: 0.97, filter: "blur(10px)" },
      { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.2 },
      0.5,
    );
  }
  if (subtitle) {
    tl.fromTo(
      subtitle,
      { y: 16, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 },
      0.8,
    );
  }
  if (dates) {
    tl.fromTo(
      dates,
      { y: 12, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9 },
      1.0,
    );
  }
  if (links) {
    tl.fromTo(
      links,
      { y: 10, filter: "blur(5px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8 },
      1.15,
    );
  }

  const layers = [...hero.querySelectorAll<HTMLImageElement>("[data-hero-layer] img")];
  const decoded = Promise.all(layers.map((img) => img.decode().catch(() => undefined)));
  const timeout = new Promise((resolve) => setTimeout(resolve, 700));
  void Promise.race([decoded, timeout]).then(() => {
    if (!cancelled()) tl.play();
  });
}

export function HeroScene() {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const birdsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HeroSceneController | null>(null);

  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    const birds = birdsRef.current;
    const hero = back?.closest<HTMLElement>("[data-hero]");
    const stage = hero?.querySelector<HTMLElement>("[data-hero-stage]");
    if (!back || !front || !birds || !hero || !stage) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const abort = new AbortController();
      void createHeroScene({ hero, stage, back, front, birds, signal: abort.signal }).then((scene) => {
        if (abort.signal.aborted) scene?.destroy();
        else sceneRef.current = scene;
      });
      return () => {
        abort.abort();
        sceneRef.current?.destroy();
        sceneRef.current = null;
      };
    });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // mm.revert() kills the timeline and restores the hidden start state, so
      // React's dev double-mount simply replays the intro; the flag stops a
      // reverted run from starting late, after its images decode.
      let cancelled = false;
      playIntro(hero, () => cancelled);
      return () => {
        cancelled = true;
      };
    });
    // Reduced motion: nothing to start. The static layers from HeroStage are
    // the whole hero (no drift, no wind, no birds, no load-in), and all
    // content is visible from the first paint.
    return () => mm.revert();
  }, []);

  return (
    <>
      <canvas ref={backRef} className="hb-canvas hb-back-canvas" aria-hidden="true" />
      <div ref={birdsRef} className="hb-stage hb-birds" aria-hidden="true" />
      <canvas ref={frontRef} className="hb-canvas hb-front-canvas" aria-hidden="true" />
    </>
  );
}
