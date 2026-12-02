import { HeroStage, type HeroLink } from "@/components/effects/hero-scene/HeroStage";
import { siteConfig } from "@/config/site";

/**
 * First screen: the painted castle scene with the title lockup (venue,
 * HACKABULL, season + year, dates, essential links) and the logo.
 *
 * PLACEHOLDER: the date / Apply card was removed for this look, so Apply is
 * not on the first screen. CLAUDE.md priority #1 needs date, location and
 * Apply here before launch; bring Apply back once registration opens.
 *
 * The scene (layers, title, birds, wind) lives in
 * src/components/effects/hero-scene; move or resize its pieces in config.ts.
 */
export function Hero() {
  const { name, date, logo, organizer, venue, mlh, socials } = siteConfig;
  const year = date.start.slice(0, 4);
  const subtitle = [date.season, year].filter(Boolean).join(" ");

  // The row under the dates. Each entry drops out when its value in site.ts is
  // empty, so an unknown address hides its link instead of rendering a dead
  // "TBA" (CLAUDE.md -> Content).
  //
  // Labelled "MLH Code of Conduct" rather than carrying the MLH badge: we
  // follow their code, but `mlh.isMemberEvent` is still false, so nothing here
  // may imply membership. Add the trust badge only when that flips to true.
  const links: HeroLink[] = [
    mlh.codeOfConductUrl
      ? { label: "MLH Code of Conduct", href: mlh.codeOfConductUrl, external: true }
      : null,
    socials.email
      ? { label: socials.email, href: `mailto:${socials.email}`, external: false }
      : null,
  ].filter((link): link is HeroLink => link !== null);

  return (
    <HeroStage
      titleText={`${name} ${subtitle}`}
      subtitle={subtitle}
      kicker={organizer.name}
      tagline={[venue.name, `${venue.city}, ${venue.state}`]}
      dates={date.days}
      links={links}
      logo={logo}
    />
  );
}
