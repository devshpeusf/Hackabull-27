import { registrationIsOpen, siteConfig, venueSummary } from "@/config/site";

/**
 * First screen. CLAUDE.md priority #1: date, venue, and Apply are visible
 * here with no gate and no scrolling. Keep that true for any visual redesign.
 */
export function Hero() {
  const { name, tagline, date, venue, registrationUrl } = siteConfig;

  return (
    <section
      id="hero"
      className="flex min-h-[100svh] flex-col justify-center gap-6 px-6 py-16 sm:px-10"
    >
      <p className="text-sm tracking-widest text-muted-foreground uppercase">
        {siteConfig.organizer.name} presents
      </p>

      <h1 className="font-display text-5xl leading-none font-bold sm:text-7xl">
        {name}
      </h1>

      <p className="max-w-xl text-lg text-muted-foreground">{tagline}</p>

      <dl className="flex flex-col gap-2 text-base sm:flex-row sm:gap-8">
        <div>
          <dt className="text-xs tracking-widest text-muted-foreground uppercase">
            When
          </dt>
          <dd className="font-medium">{date.display}</dd>
        </div>
        <div>
          <dt className="text-xs tracking-widest text-muted-foreground uppercase">
            Where
          </dt>
          <dd className="font-medium">{venueSummary()}</dd>
          {venue.room ? (
            <dd className="text-sm text-muted-foreground">{venue.room}</dd>
          ) : null}
        </div>
      </dl>

      <div>
        {/* PLACEHOLDER styling — a real button component lands with the theme. */}
        <a
          href={registrationUrl}
          {...(registrationIsOpen
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="inline-flex items-center rounded-md bg-primary px-6 py-3 text-base font-semibold text-primary-foreground"
        >
          {registrationIsOpen ? "Apply now" : "Applications open soon"}
        </a>
      </div>
    </section>
  );
}
