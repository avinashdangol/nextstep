import type { Metadata } from "next";
import { AssessmentFlow } from "./AssessmentFlow";

export const metadata: Metadata = {
  title: "Career Discovery Assessment",
  description: "A short, conversational assessment that maps your interests and priorities to realistic career directions. Unsure is always an option.",
};

export default function AssessmentPage() {
  return <AssessmentFlow />;
}
