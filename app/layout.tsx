import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnalyticsConsent from "@/components/AnalyticsConsent";
import { LanguageProvider } from "@/components/LanguageContext";

export const metadata: Metadata = {
  title: {
    default: "EXNABLE | Custom Software Development & Technology Partner",
    template: "%s | EXNABLE"
  },
  description:
    "EXNABLE builds custom software, web & mobile applications, business platforms, API integrations, AI and automation solutions.",
  metadataBase: new URL("https://exnable.com"),
  alternates: { canonical: "https://exnable.com" },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "any" }],
    shortcut: ["/favicon.svg"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  },
  openGraph: {
    title: "EXNABLE | Custom Software Development & Technology Partner",
    description:
      "EXNABLE builds custom software, web & mobile applications, business platforms, API integrations, AI and automation solutions.",
    url: "https://exnable.com",
    siteName: "EXNABLE",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EXNABLE | Enable What's Next." }],
    type: "website"
  },
  twitter: { card: "summary_large_image", title: "EXNABLE | Custom Software Development & Technology Partner", description: "Custom software, web & mobile applications, business platforms, API integrations, AI and automation solutions." }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": "https://exnable.com/#organization",
          logo: "https://exnable.com/brand/logo-light.svg",
          name: "EXNABLE",
          url: "https://exnable.com",
          description: "Custom software development and technology partnership for modern businesses.",
          email: "contact@exnable.com"
        }) }} />
        <LanguageProvider>
          <Header />
          {children}
          <Footer />
          <AnalyticsConsent />
        </LanguageProvider>
      </body>
    </html>
  );
}
