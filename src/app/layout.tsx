import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Analytics } from "@/components/Analytics";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const SITE = "https://avinashdangol.github.io/nextstep";
const OG_IMAGE = { url: `${SITE}/og.png`, width: 1200, height: 630, alt: "NEXTSTEP – Find Your Direction. Build Your Future." };
const DESCRIPTION = "Free career and education guidance: discover what suits you, find the right Master's, compare countries to study and settle in, and build a practical plan.";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE}/`),
  title: { default: "NEXTSTEP – Find Your Direction. Build Your Future.", template: "%s · NEXTSTEP" },
  description: DESCRIPTION,
  openGraph: { title: "NEXTSTEP – Find Your Direction. Build Your Future.", description: DESCRIPTION, type: "website", siteName: "NEXTSTEP", url: `${SITE}/`, images: [OG_IMAGE], locale: "en_GB" },
  twitter: { card: "summary_large_image", title: "NEXTSTEP – Find Your Direction. Build Your Future.", description: DESCRIPTION, images: [OG_IMAGE.url] },
};

export const viewport: Viewport = { themeColor: "#07060D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans">
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
