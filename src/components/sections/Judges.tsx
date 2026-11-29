import { siteConfig } from "@/config/site";

/** Headshots live in /public/judges (WebP/AVIF, max 640px wide). */
export function Judges() {
  const { judges } = siteConfig;

  return (
    <section id="judges" className="flex flex-col gap-6 px-6 py-16 sm:px-10">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">Judges</h2>

      {judges.length === 0 ? (
        <p className="text-muted-foreground">
          PLACEHOLDER — add judges to `siteConfig.judges` in src/config/site.ts.
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {judges.map((judge) => (
            <li key={judge.name} className="flex flex-col gap-1 rounded-lg border p-5">
              <h3 className="font-medium">{judge.name}</h3>
              {judge.role ? (
                <p className="text-sm text-muted-foreground">{judge.role}</p>
              ) : null}
              {judge.socials.linkedin ? (
                <a
                  href={judge.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm underline-offset-4 hover:underline"
                >
                  LinkedIn
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
