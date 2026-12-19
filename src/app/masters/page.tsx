import type { Metadata } from "next";
import { Finder } from "./Finder";

export const metadata: Metadata = {
  title: "Master's Degree Finder",
  description: "Search Master's programmes in Europe, the UK, Canada and Australia by country, language, tuition and requirements. Details checked against official university pages.",
};

export default function MastersPage() {
  return <Finder />;
}
