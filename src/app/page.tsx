import { Hero } from "@/components/sections/Hero";

/**
 * PLACEHOLDER SITE: the hero is the whole page for now.
 *
 * About, Tracks, Schedule, Sponsors, Judges, Team, FAQ and Footer are written
 * and still live in src/components/sections — they are left out here on
 * purpose because their content in src/config/site.ts is still PLACEHOLDER.
 * Render them again (and restore Apply on the first screen, CLAUDE.md priority
 * #1) once the real event content lands.
 *
 * Every section is a Server Component reading from src/config/site.ts; add
 * "use client" to the smallest interactive piece only.
 *
 * `ensureStatic = "navigation"` makes the build fail if anything in this route
 * starts rendering per request. CLAUDE.md requires this page to prerender as
 * fully static (○ in `next build`), so the guard is intentional: if a build
 * breaks here, something pulled in request-time data, not static content.
 */
export const ensureStatic = "navigation";

export default function Home() {
  return (
    <main className="flex flex-col">
      <Hero />
    </main>
  );
}
