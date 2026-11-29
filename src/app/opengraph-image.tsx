import { ImageResponse } from "next/og";
import { siteConfig, venueSummary } from "@/config/site";

// Generated at build time (no request-time APIs), so the card is a static
// asset. Keep it text-only: no next/font here, no remote images to fetch.
export const alt = `${siteConfig.name} — ${siteConfig.date.display}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
          padding: 80,
          // PLACEHOLDER palette — match the theme once it's picked.
          background: "#0b0b14",
          color: "#f5f5f5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 8, color: "#9b9bb4" }}>
          {siteConfig.organizer.name.toUpperCase()}
        </div>
        <div style={{ fontSize: 132, fontWeight: 700, lineHeight: 1 }}>
          {siteConfig.name}
        </div>
        <div style={{ fontSize: 40 }}>{siteConfig.date.display}</div>
        <div style={{ fontSize: 32, color: "#9b9bb4" }}>{venueSummary()}</div>
      </div>
    ),
    size,
  );
}
