/**
 * Every event fact on this site lives here. Components read from `siteConfig`
 * and never hard-code dates, links, names, or copy (see CLAUDE.md → Content).
 *
 * Anything we don't know yet is marked `PLACEHOLDER` in the value itself, so an
 * un-updated field is obvious on the page instead of silently shipping as
 * fact. Search this file for "PLACEHOLDER" to see what still needs filling in.
 *
 * Optional fields (role, photo, socials, description) are empty strings or
 * omitted when unknown — the UI hides the line rather than printing "TBA".
 */

export type EventDate = {
  /** Human-readable date for headings and the Apply card. */
  display: string;
  /** Season shown before the year under the hero title ("Spring" -> "Spring 2027"); empty shows the year alone. */
  season: string;
  /** Days without the year, shown under "Spring 2027" in the hero; empty hides the line. */
  days: string;
  /** ISO 8601 with offset — feeds JSON-LD `startDate` and the OG image. */
  start: string;
  /** ISO 8601 with offset — feeds JSON-LD `endDate`. */
  end: string;
  /** IANA zone. The schedule highlights the current block in this zone. */
  timeZone: string;
};

export type Venue = {
  name: string;
  /** Room / building once it's confirmed; empty hides the line. */
  room: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  /** Google Maps link for the "get directions" action; empty hides it. */
  mapUrl: string;
};

export type Mlh = {
  /** Flip to true only once MLH confirms us as a Member Event. */
  isMemberEvent: boolean;
  label: string;
  codeOfConductUrl: string;
  siteUrl: string;
};

export type Socials = {
  instagram: string;
  discord: string;
  linkedin: string;
  /** Empty strings hide their icon. */
  email: string;
};

export type Track = {
  name: string;
  /** Short label such as "TRACK 01". */
  num: string;
  blurb: string;
  /** Prize or award attached to the track; empty hides the line. */
  prize: string;
};

export type ScheduleItem = {
  /** 24-hour local time, "HH:MM", in `date.timeZone`. */
  time: string;
  title: string;
  /** Room or area; empty hides the line. */
  location: string;
  /** One-line detail; empty hides the line. */
  detail: string;
};

export type ScheduleDay = {
  /** Heading for the day, e.g. "Saturday". */
  label: string;
  /** ISO date (YYYY-MM-DD) used to resolve "happening now". */
  date: string;
  items: ScheduleItem[];
};

export type SponsorTier = "platinum" | "gold" | "silver" | "community";

export type Sponsor = {
  name: string;
  /** Path under /public/sponsors — WebP or AVIF. Empty renders the name. */
  logo: string;
  url: string;
  tier: SponsorTier;
};

export type Judge = {
  name: string;
  /** "Title, Company". Empty hides the line. */
  role: string;
  /** Path under /public/judges — WebP/AVIF, max 640px wide. */
  photo: string;
  socials: { linkedin?: string; website?: string };
};

export type TeamMember = {
  name: string;
  /** Empty hides the line. */
  role: string;
  /** Committee or sub-team, used to group the roster. */
  team: string;
  /** Path under /public/team — WebP/AVIF, max 640px wide. */
  photo: string;
  linkedin: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export const siteConfig = {
  /** Eighth edition. The Roman numeral is part of the event name this cycle. */
  name: "Hackabull VIII",
  /** Shown after the name in the title template and OG image. */
  shortDescription: "SHPE USF's spring hackathon",
  tagline: "PLACEHOLDER — one-line hook for the hero, pick with the theme.",
  description:
    "Hackabull is SHPE USF's spring hackathon at the University of South Florida. PLACEHOLDER — rewrite once the theme, date, and format are locked.",

  /** Event logo, shown in the hero's top-left corner. 256x256 with a transparent background. */
  logo: {
    src: "/brand/logo.webp", // PLACEHOLDER — cleaned up from a photo of the draft; swap for the exported file.
    alt: "Hackabull logo",
  },

  /** Production origin. Drives metadataBase, sitemap, robots, and JSON-LD. */
  url: "https://hackabull-27.vercel.app", // PLACEHOLDER — swap for the real domain before launch.

  /** Registration platform. "#" means "not open yet": the UI won't link out. */
  registrationUrl: "#", // PLACEHOLDER
  /** Project submission platform (Devpost etc.); empty hides the link. */
  submissionUrl: "",

  organizer: {
    name: "SHPE USF",
    url: "https://www.shpeusf.com", // PLACEHOLDER — confirm the chapter URL.
  },

  date: {
    display: "March 27–28, 2027",
    season: "Spring",
    days: "March 27–28",
    start: "2027-03-27T09:00:00-04:00", // PLACEHOLDER time — confirm start/end hours.
    end: "2027-03-28T17:00:00-04:00", // PLACEHOLDER time
    timeZone: "America/New_York",
  } satisfies EventDate,

  venue: {
    name: "University of South Florida",
    room: "PLACEHOLDER — building and room",
    streetAddress: "4202 E Fowler Ave",
    city: "Tampa",
    state: "FL",
    postalCode: "33620",
    country: "US",
    mapUrl: "https://maps.google.com/?q=University+of+South+Florida+Tampa",
  } satisfies Venue,

  mlh: {
    isMemberEvent: false, // PLACEHOLDER — true only once MLH confirms.
    label: "An MLH Member Event",
    codeOfConductUrl: "https://mlh.io/code-of-conduct",
    siteUrl: "https://mlh.io",
  } satisfies Mlh,

  /** Event-day info. Empty strings hide their row (see CLAUDE.md). */
  eventDay: {
    discordUrl: "",
    wifiNetwork: "", // PLACEHOLDER
    wifiPassword: "", // PLACEHOLDER
    parkingInfo: "", // PLACEHOLDER
    submissionDeadline: "", // PLACEHOLDER — ISO 8601 with offset
  },

  socials: {
    instagram: "https://www.instagram.com/hackabull/",
    discord: "", // PLACEHOLDER — invite link
    linkedin: "https://www.linkedin.com/company/shpe-usf",
    /** Public inbox for hacker questions; shown in the hero and the footer. */
    email: "hackabull.dev@gmail.com",
  } satisfies Socials,

  tracks: [
    {
      name: "PLACEHOLDER — Track 1",
      num: "TRACK 01",
      blurb: "PLACEHOLDER — what hackers build for this track.",
      prize: "",
    },
    {
      name: "PLACEHOLDER — Track 2",
      num: "TRACK 02",
      blurb: "PLACEHOLDER — what hackers build for this track.",
      prize: "",
    },
    {
      name: "PLACEHOLDER — Track 3",
      num: "TRACK 03",
      blurb: "PLACEHOLDER — what hackers build for this track.",
      prize: "",
    },
  ] satisfies Track[],

  /** One entry per day. Times are local to `date.timeZone`. */
  schedule: [
    {
      label: "Day 1",
      date: "2027-03-20", // PLACEHOLDER
      items: [
        { time: "09:00", title: "Check-in opens", location: "", detail: "PLACEHOLDER" },
        { time: "10:00", title: "Opening ceremony", location: "", detail: "" },
        { time: "11:00", title: "Hacking begins", location: "", detail: "" },
      ],
    },
    {
      label: "Day 2",
      date: "2027-03-21", // PLACEHOLDER
      items: [
        { time: "11:00", title: "Submissions due", location: "", detail: "" },
        { time: "13:00", title: "Judging", location: "", detail: "" },
        { time: "16:00", title: "Closing ceremony and awards", location: "", detail: "" },
      ],
    },
  ] satisfies ScheduleDay[],

  /** Add a sponsor: one entry here plus a logo in /public/sponsors. */
  sponsors: [] as Sponsor[],

  /** Add a judge: one entry here plus a headshot in /public/judges. */
  judges: [] as Judge[],

  /** The organizing team. Add a member here plus a photo in /public/team. */
  team: [] as TeamMember[],

  faq: [
    {
      question: "Who can participate?",
      answer:
        "PLACEHOLDER — confirm eligibility (currently enrolled college students, team size limits, walk-ins).",
    },
    {
      question: "How much does it cost?",
      answer: "PLACEHOLDER — confirm cost and what's included (meals, swag, workshops).",
    },
    {
      question: "Do I need a team?",
      answer: "PLACEHOLDER — confirm team size rules and how team matching works.",
    },
    {
      question: "Do I need to know how to code?",
      answer:
        "PLACEHOLDER — confirm beginner support (workshops, mentors) before publishing.",
    },
    {
      question: "What should I bring?",
      answer: "PLACEHOLDER — laptop, charger, student ID, anything venue-specific.",
    },
  ] satisfies FaqItem[],
} as const;

export type SiteConfig = typeof siteConfig;

/**
 * True once `registrationUrl` points at a real platform. The Apply button
 * stays visible either way, but only links out (and only opens a new tab)
 * when there's something to link to.
 */
export const registrationIsOpen = siteConfig.registrationUrl.startsWith("http");

/** One-line venue string for the hero, the OG image, and JSON-LD. */
export function venueSummary(): string {
  const { name, city, state } = siteConfig.venue;
  return `${name} · ${city}, ${state}`;
}
