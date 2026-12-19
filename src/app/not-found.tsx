import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page max-w-xl py-24">
      <p className="eyebrow mb-3">404</p>
      <h1 className="text-3xl font-bold">This page doesn't exist</h1>
      <p className="muted mt-3">It may have moved. Here are some good places to start.</p>
      <div className="mt-8 flex flex-wrap gap-3"><Link href="/" className="btn-primary no-underline">Home</Link><Link href="/assessment/" className="btn-secondary no-underline">Take the assessment</Link></div>
    </section>
  );
}
