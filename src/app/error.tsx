"use client";
import { useEffect } from "react";

/** Friendly fallback instead of a blank "Application error" screen. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
    // A missing script after a new deploy: one reload fixes it.
    if (/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/.test(`${error.name} ${error.message}`)) {
      try {
        if (!sessionStorage.getItem("ns-reloaded")) {
          sessionStorage.setItem("ns-reloaded", "1");
          location.reload();
        }
      } catch {}
    }
  }, [error]);
  return (
    <section className="container-page max-w-lg py-24">
      <h1 className="text-2xl font-bold">Something went wrong on this page</h1>
      <p className="muted mt-3">Your saved answers are safe on this device. Please try again. If you use your browser&rsquo;s translate feature, try the language menu at the top instead.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button className="btn-primary" onClick={() => reset()}>Try again</button>
        <button className="btn-secondary" onClick={() => location.reload()}>Reload the page</button>
      </div>
    </section>
  );
}
