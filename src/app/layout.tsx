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

// Runs before React starts. (1) Browser translators (Chrome "Translate this page", Google Translate)
// replace text nodes, which makes React crash with removeChild/insertBefore errors; ignore those
// mismatches instead. (2) After a new deploy, an old cached page can ask for script files that no
// longer exist; reload once to get the new version.
const BOOT_SCRIPT = `(function(){try{
var rc=Node.prototype.removeChild;Node.prototype.removeChild=function(c){if(c&&c.parentNode!==this){return c}return rc.apply(this,arguments)};
var ib=Node.prototype.insertBefore;Node.prototype.insertBefore=function(n,r){if(r&&r.parentNode!==this){return n}return ib.apply(this,arguments)};
window.__nsPatched=true;
function reloadOnce(){try{if(sessionStorage.getItem('ns-reloaded'))return;sessionStorage.setItem('ns-reloaded','1')}catch(e){}location.reload()}
window.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&(t.src||'').indexOf('/_next/')>-1)reloadOnce();if(e.message&&/ChunkLoadError|Loading chunk/.test(e.message))reloadOnce()},true);
window.addEventListener('unhandledrejection',function(e){var m=String(e.reason&&(e.reason.name+' '+e.reason.message));if(/ChunkLoadError|Loading chunk/.test(m))reloadOnce()});
window.addEventListener('load',function(){setTimeout(function(){try{sessionStorage.removeItem('ns-reloaded')}catch(e){}},10000)});
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body className="min-h-screen font-sans">
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
