import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEED_PROGRAMMES } from "@/lib/data/programmes";
import { ProgrammeDetail } from "@/components/ProgrammeDetail";

export function generateStaticParams() {
  return SEED_PROGRAMMES.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = SEED_PROGRAMMES.find((x) => x.id === id);
  return p ? { title: `${p.name} – ${p.university}`, description: `${p.name} at ${p.university}: tuition, requirements, deadlines and official links. Last checked ${p.lastChecked}.` } : {};
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = SEED_PROGRAMMES.find((x) => x.id === id);
  if (!p) notFound();
  return <ProgrammeDetail p={p} />;
}
