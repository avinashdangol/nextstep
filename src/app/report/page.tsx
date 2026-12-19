import type { Metadata } from "next";
import { ReportView } from "./ReportView";

export const metadata: Metadata = { title: "My Career Report", robots: { index: false } };

export default function ReportPage() {
  return <ReportView />;
}
