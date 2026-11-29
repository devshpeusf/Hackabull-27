import type { NextConfig } from "next";

/**
 * Security headers for every route.
 *
 * This site prerenders as fully static, and Next.js can only inject a CSP
 * nonce while server-rendering a request (see the Next.js Content Security
 * Policy guide). A nonce would therefore force dynamic rendering on every
 * page, so the policy below allows inline script/style instead and keeps
 * every other source locked to this origin.
 *
 * Update `script-src` / `connect-src` whenever a third-party script or embed
 * is added (CLAUDE.md -> Security). Current third parties:
 *   - Vercel Web Analytics + Speed Insights: served from /_vercel/* on the
 *     deployment itself ('self'), and from va.vercel-scripts.com during local
 *     development and preview debugging.
 *   - next/font: fonts are self-hosted at build time, so 'self' covers them;
 *     the font CSS is injected inline, which 'unsafe-inline' in style-src
 *     allows.
 */
const isDev = process.env.NODE_ENV === "development";

const contentSecurityPolicy = [
  "default-src 'self'",
  // 'unsafe-eval' is only needed in development, where React uses eval to
  // rebuild server error stacks. Production never gets it.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  "font-src 'self' data:",
  "connect-src 'self' https://va.vercel-scripts.com https://vitals.vercel-insights.com",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // Pin Turbopack's root to this directory so its dependency graph and cache
  // stay scoped to the app, whatever sits in the folders above it.
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  images: {
    // AVIF first, WebP as the fallback.
    formats: ["image/avif", "image/webp"],
    // Trimmed from the defaults (which run to 3840): nothing on this site is
    // rendered above 1920, so the larger breakpoints would only add variants
    // to generate and cache.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 112, 128, 256],
  },

  compiler: {
    // Strip console.* from the production bundle, but keep errors.
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },

  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
