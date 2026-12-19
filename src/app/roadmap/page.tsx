import type { Metadata } from "next";
import { Suspense } from "react";
import { RoadmapView } from "./RoadmapView";

export const metadata: Metadata = { title: "My Learning Roadmap", description: "A month-by-month learning plan with weekly tasks, free resources and progress tracking." };

export default function RoadmapPage() {
  return (
    <Suspense fallback={<div className="container-page py-24"><p className="muted">Loading your roadmap…</p></div>}>
      <RoadmapView />
    </Suspense>
  );
}
