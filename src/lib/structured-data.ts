import { siteConfig } from "@/config/site";

/**
 * JSON-LD `Event` object for the home page. Built from siteConfig so the
 * structured data can never drift from what the page shows.
 *
 * Rendered by src/app/layout.tsx. Validate changes with
 * https://validator.schema.org before launch.
 */
export function eventJsonLd() {
  const { name, description, url, date, venue, organizer, registrationUrl } =
    siteConfig;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name,
    description,
    url,
    startDate: date.start,
    endDate: date.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: venue.streetAddress,
        addressLocality: venue.city,
        addressRegion: venue.state,
        postalCode: venue.postalCode,
        addressCountry: venue.country,
      },
    },
    organizer: {
      "@type": "Organization",
      name: organizer.name,
      url: organizer.url,
    },
    image: [`${url}/opengraph-image`],
    // Only advertise registration once it actually points somewhere.
    ...(registrationUrl.startsWith("http")
      ? {
          offers: {
            "@type": "Offer",
            url: registrationUrl,
            availability: "https://schema.org/InStock",
            price: "0",
            priceCurrency: "USD",
          },
        }
      : {}),
  };
}

/**
 * JSON.stringify does not escape characters that can break out of a <script>
 * tag, so `<` is replaced with its unicode escape (per the Next.js JSON-LD
 * guide) before the payload is injected.
 */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
