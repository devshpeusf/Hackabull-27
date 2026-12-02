import { HeroStage } from "@/components/effects/hero-scene/HeroStage";
import { siteConfig } from "@/config/site";

/**
 * First screen: the painted castle scene with the title lockup (venue,
 * HACKABULL, season + year) and the logo.
 *
 * PLACEHOLDER: the date / Apply card was removed for this look, so Apply is
 * not on the first screen. CLAUDE.md priority #1 needs date, location and
 * Apply here before launch; bring Apply back once registration opens.
 *
 * The scene (layers, title, birds, wind) lives in
 * src/components/effects/hero-scene; move or resize its pieces in config.ts.
 */
export function Hero() {
  const { name, date, logo, organizer, venue } = siteConfig;
  const year = date.start.slice(0, 4);
  const subtitle = [date.season, year].filter(Boolean).join(" ");

  return (
    <HeroStage
      titleText={`${name} ${subtitle}`}
      subtitle={subtitle}
      kicker={organizer.name}
      tagline={[venue.name, `${venue.city}, ${venue.state}`]}
      dates={date.days}
      logo={logo}
    />
  );
}
