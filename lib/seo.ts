import type { Metadata } from "next";

const baseUrl = "https://exnable.com";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: `${baseUrl}${path}` },
    openGraph: {
      title: `${title} | EXNABLE`,
      description,
      url: `${baseUrl}${path}`,
      siteName: "EXNABLE",
      locale: "en_US",
      type: path.startsWith("/work/") ? "article" : "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EXNABLE | Enable What's Next." }]
    },
    twitter: { card: "summary_large_image", title: `${title} | EXNABLE`, description }
  };
}
