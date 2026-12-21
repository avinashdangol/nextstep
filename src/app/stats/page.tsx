import type { Metadata } from "next";
import { StatsView } from "./StatsView";

export const metadata: Metadata = { title: "Visitor stats", robots: { index: false, follow: false } };

export default function StatsPage() {
  return <StatsView />;
}
