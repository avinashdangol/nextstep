import type { Metadata } from "next";
import { AssessmentFlow } from "./AssessmentFlow";

export const metadata: Metadata = {
  title: "Career Discovery Assessment",
  description: "A short, conversational assessment that maps your interests and priorities to realistic career directions. Unsure is always an option.",
  openGraph: {
    title: "Free Career Discovery Assessment – NEXTSTEP",
    description: "Feeling lost about your future? Answer short questions and get explained career recommendations, a learning roadmap and study-abroad options. Free, about 10 minutes.",
    url: "https://avinashdangol.github.io/nextstep/assessment/",
    siteName: "NEXTSTEP",
    type: "website",
    images: [{ url: "https://avinashdangol.github.io/nextstep/og.png", width: 1200, height: 630, alt: "NEXTSTEP career assessment" }],
  },
  twitter: { card: "summary_large_image", title: "Free Career Discovery Assessment – NEXTSTEP", images: ["https://avinashdangol.github.io/nextstep/og.png"] },
};

export default function AssessmentPage() {
  return <AssessmentFlow />;
}
