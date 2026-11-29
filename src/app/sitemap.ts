import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/**
 * One route for now. Add an entry here when a new page ships (schedule,
 * code of conduct, etc.).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Without "use cache", reading the clock here counts as request-time work
  // under Cache Components and the route is served dynamically (ƒ). Caching it
  // stamps lastModified at build time and keeps the route static (○).
  "use cache";

  return [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
