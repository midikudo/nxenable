import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/share/"] },
    sitemap: "https://nxenable.co/sitemap.xml"
  };
}
