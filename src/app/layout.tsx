import type { Metadata, Viewport } from "next";
// PLACEHOLDER FONTS: Space Grotesk (display / headings) and Inter (body).
// Swap both when the theme is chosen — CLAUDE.md requires a display font for
// headings only and a readable font for body text, loaded through next/font.
import { Space_Grotesk, Inter, Cinzel } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { siteConfig } from "@/config/site";
import { eventJsonLd, jsonLdScript } from "@/lib/structured-data";
import "./globals.css";

const display = Space_Grotesk({
  variable: "--font-display-face",
  subsets: ["latin"],
  display: "swap",
});

// Title lettering only (SPRING 2027 and the venue under the HACKABULL art):
// classical capitals to match the painted title. One weight only, and it's
// on the first screen, so it keeps next/font's default preload.
const titleFace = Cinzel({
  variable: "--font-title-face",
  subsets: ["latin"],
  weight: "700",
  display: "swap",
});

const body = Inter({
  variable: "--font-body-face",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.shortDescription}`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "Hackabull",
    "hackathon",
    "SHPE",
    "SHPE USF",
    "University of South Florida",
    "USF",
    "Tampa",
  ],
  authors: [{ name: siteConfig.organizer.name, url: siteConfig.organizer.url }],
  creator: siteConfig.organizer.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.shortDescription}`,
    description: siteConfig.description,
    url: siteConfig.url,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.shortDescription}`,
    description: siteConfig.description,
  },
  // opengraph-image.tsx supplies the image for both cards.
};

/**
 * `viewportFit: "cover"` lets the hero paint into the notch and home-indicator
 * areas; hero-scene.css then keeps the logo and title lockup clear of them
 * with env(safe-area-inset-*). `themeColor` matches the hero's sky so the
 * browser chrome blends into the first screen on mobile.
 */
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#6f9fd8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${titleFace.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        {/* Structured data is data, not executable code, so a plain <script>
            is correct here (next/script is for loading JS). */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(eventJsonLd()) }}
        />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
