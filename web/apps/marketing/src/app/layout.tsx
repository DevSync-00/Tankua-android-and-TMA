import type { Metadata } from "next";
import localFont from "next/font/local";
import "@tankua/ui/styles.css";
import "./globals.css";
import "./home.css";
import { MarketingNavbar } from "@/components/MarketingNavbar";
import { MarketingFooter } from "@/components/MarketingFooter";
import { PLAY_STORE_URL } from "@/lib/app-stores";
import { SITE_URL } from "@/lib/seo";
import { TELEGRAM_MINI_APP_URL } from "@/lib/telegram";

const inter = localFont({
  src: "../../../../packages/ui/src/fonts/Inter-Latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});

const playfair = localFont({
  src: "./fonts/PlayfairDisplay.ttf",
  weight: "400 900",
  display: "swap",
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ethiopia Tours & Local Travel Experiences | Tankua",
    template: "%s | Tankua",
  },
  description: "Discover and book Ethiopia tours with trusted local providers. Explore cultural journeys, historical sites, wildlife, trekking, and unforgettable destinations.",
  keywords: ["Ethiopia", "tours", "travel", "adventure", "cultural tours", "Lalibela", "Simien Mountains", "Danakil", "booking", "tourism"],
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "Ethiopia Tours & Local Travel Experiences | Tankua",
    description: "Discover and book Ethiopia tours with trusted local providers.",
    url: SITE_URL,
    type: "website",
    locale: "en_US",
    siteName: "Tankua",
  },
  twitter: {
    card: "summary",
    title: "Ethiopia Tours & Local Travel Experiences | Tankua",
    description: "Discover and book Ethiopia tours with trusted local providers.",
  },
  alternates: { canonical: "/" },
  category: "travel",
  other: { "page-type": "service", "site-kind": "other" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Tankua",
        url: SITE_URL,
        logo: `${SITE_URL}/favicon.png`,
        description: "A marketplace for discovering and booking tours across Ethiopia with trusted local travel providers.",
        email: "support@tankua.et",
        address: { "@type": "PostalAddress", addressLocality: "Addis Ababa", addressCountry: "ET" },
        sameAs: [PLAY_STORE_URL, TELEGRAM_MINI_APP_URL],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Tankua",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <html lang="en" data-type="service" className="scroll-smooth motion-reduce:scroll-auto">
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
        <a href="#main-content" className="tankua-skip">Skip to content</a>
        <MarketingNavbar />
        <div id="main-content" className="site-content" tabIndex={-1}>{children}</div>
        <MarketingFooter />
      </body>
    </html>
  );
}

