import type { Metadata } from "next";
import { Advisor } from "./Advisor";

export const metadata: Metadata = { title: "AI Career Advisor", description: "Ask an AI career advisor about careers, skills, Master's degrees and studying abroad. It separates verified facts from estimates." };

export default function AdvisorPage() {
  return <Advisor />;
}
