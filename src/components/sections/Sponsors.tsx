import { siteConfig } from "@/config/site";

/**
 * Logos go in /public/sponsors as WebP or AVIF and render through next/image
 * once the layout is designed; the name is the fallback while `logo` is empty.
 */
export function Sponsors() {
  const { sponsors } = siteConfig;

  return (
    <section id="sponsors" className="flex flex-col gap-6 px-6 py-16 sm:px-10">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">Sponsors</h2>

      {sponsors.length === 0 ? (
        <p className="text-muted-foreground">
          PLACEHOLDER — add sponsors to `siteConfig.sponsors` in
          src/config/site.ts.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-6">
          {sponsors.map((sponsor) => (
            <li key={sponsor.name}>
              <a
                href={sponsor.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-medium underline-offset-4 hover:underline"
              >
                {sponsor.name}
              </a>
              <p className="text-xs tracking-widest text-muted-foreground uppercase">
                {sponsor.tier}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
