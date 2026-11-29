import { About } from "@/components/sections/About";
import { FAQ } from "@/components/sections/FAQ";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { Judges } from "@/components/sections/Judges";
import { Schedule } from "@/components/sections/Schedule";
import { Sponsors } from "@/components/sections/Sponsors";
import { Team } from "@/components/sections/Team";
import { Tracks } from "@/components/sections/Tracks";

/**
 * The whole site is one page. Every section is a Server Component reading from
 * src/config/site.ts; add "use client" to the smallest interactive piece only.
 *
 * `ensureStatic = "navigation"` makes the build fail if anything in this route
 * starts rendering per request. CLAUDE.md requires this page to prerender as
 * fully static (○ in `next build`), so the guard is intentional: if a build
 * breaks here, something pulled in request-time data, not static content.
 */
export const ensureStatic = "navigation";

export default function Home() {
  return (
    <>
      <main className="flex flex-col">
        <Hero />
        <About />
        <Tracks />
        <Schedule />
        <Sponsors />
        <Judges />
        <Team />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
