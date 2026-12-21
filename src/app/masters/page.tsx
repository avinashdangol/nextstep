import type { Metadata } from "next";
import { Finder } from "./Finder";
import { ManagementMasters } from "./ManagementMasters";

export const metadata: Metadata = {
  title: "Master's Degree Finder",
  description: "Search Master's programmes, including management and MBA options, by country, language, tuition and requirements. Details checked against official university pages.",
};

export default function MastersPage() {
  return (
    <>
      <Finder />
      <ManagementMasters />
    </>
  );
}
