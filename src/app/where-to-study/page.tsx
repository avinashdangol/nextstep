import type { Metadata } from "next";
import { WhereToStudy } from "./WhereToStudy";

export const metadata: Metadata = {
  title: "Where Can I Study? Top 10 countries for studying and settling",
  description: "Personalised ranking of 10 countries for studying a Master's and building a life afterwards: tuition, post-study work, residency paths and well-known universities.",
  openGraph: { title: "Where can I study? Top 10 countries for studying and settling", description: "Find which countries fit your budget, language and plans to stay after graduation.", url: "https://avinashdangol.github.io/nextstep/where-to-study/", siteName: "NEXTSTEP", type: "website", images: [{ url: "https://avinashdangol.github.io/nextstep/og.png", width: 1200, height: 630 }] },
};

export default function Page() {
  return <WhereToStudy />;
}
