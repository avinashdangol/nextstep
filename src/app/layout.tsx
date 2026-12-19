import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "NEXTSTEP – Find Your Direction. Build Your Future.", template: "%s · NEXTSTEP" },
  description: "Free AI-assisted career and education guidance: discover what suits you, compare Master's programmes, explore study-abroad pathways and build a practical learning roadmap.",
  openGraph: { title: "NEXTSTEP", description: "Find Your Direction. Build Your Future.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#FAF8F4", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans">
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
