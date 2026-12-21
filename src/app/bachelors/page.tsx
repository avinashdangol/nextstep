import type { Metadata } from "next";
import { BachelorsGuide } from "./BachelorsGuide";

export const metadata: Metadata = {
  title: "What should I study? Bachelor's guide",
  description: "For school leavers: Bachelor's subjects matched to your interests, the careers they lead to, and how to apply in 12 countries with well-known universities.",
  openGraph: { title: "What should I study? A free Bachelor's guide", description: "Bachelor's subjects matched to your interests, career opportunities, and how to apply in 12 countries.", url: "https://avinashdangol.github.io/nextstep/bachelors/", siteName: "NEXTSTEP", type: "website", images: [{ url: "https://avinashdangol.github.io/nextstep/og.png", width: 1200, height: 630 }] },
};

export default function Page() {
  return <BachelorsGuide />;
}
