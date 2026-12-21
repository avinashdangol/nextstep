import type { Metadata } from "next";
import { Advisor } from "./Advisor";

export const metadata: Metadata = { title: "Career Guide", description: "Free answers about careers, skills, Bachelor's and Master's degrees and studying abroad, from NEXTSTEP's checked information." };

export default function AdvisorPage() {
  return <Advisor />;
}
