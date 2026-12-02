import type { MetadataRoute } from "next";
import { siteIndexable, siteOrigin } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: siteIndexable ? `${siteOrigin}/sitemap.xml` : undefined,
  };
}
