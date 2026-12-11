import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const currentDate = new Date().toISOString().split("T")[0];

  const publicRoutes = [
    { route: "", priority: 1.0, changeFrequency: "weekly" as const },
    { route: "/features", priority: 0.9, changeFrequency: "monthly" as const },
    { route: "/docs", priority: 0.9, changeFrequency: "weekly" as const },
    { route: "/status", priority: 0.8, changeFrequency: "hourly" as const },
    { route: "/about", priority: 0.7, changeFrequency: "monthly" as const },
    { route: "/faq", priority: 0.7, changeFrequency: "monthly" as const },
    { route: "/help", priority: 0.7, changeFrequency: "monthly" as const },
    { route: "/contact", priority: 0.6, changeFrequency: "monthly" as const },
    { route: "/security", priority: 0.6, changeFrequency: "monthly" as const },
    { route: "/terms", priority: 0.5, changeFrequency: "yearly" as const },
    { route: "/privacy", priority: 0.5, changeFrequency: "yearly" as const },
    { route: "/cookies", priority: 0.5, changeFrequency: "yearly" as const },
  ];

  return publicRoutes.map(({ route, priority, changeFrequency }) => ({
    url: `${baseUrl}${route}`,
    lastModified: currentDate,
    changeFrequency,
    priority,
  }));
}
