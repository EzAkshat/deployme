import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: [
        "/",
        "/features",
        "/docs",
        "/about",
        "/contact",
        "/faq",
        "/help",
        "/terms",
        "/privacy",
        "/cookies",
        "/security",
        "/status",
      ],
      disallow: [
        "/dashboard",
        "/settings",
        "/projects/",
        "/teams/",
        "/admin/",
        "/api/",
        "/invitations/",
        "/integrations/",
        "/new",
        "/onboarding",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
