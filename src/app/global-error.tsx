"use client";

/** Last-resort fallback if the whole layout fails. Plain HTML so it works without the app's styles. */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", background: "#07060D", color: "#F3F1FF", fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", padding: 24 }}>
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 24, margin: 0 }}>NEXTSTEP couldn&rsquo;t load</h1>
          <p style={{ color: "#A39FC0", lineHeight: 1.6 }}>Please reload the page. Your saved answers are safe on this device.</p>
          <button onClick={() => location.reload()} style={{ background: "#6A52F5", color: "#fff", border: 0, borderRadius: 12, padding: "12px 20px", fontWeight: 600, fontSize: 15, cursor: "pointer", marginRight: 8 }}>Reload</button>
          <button onClick={() => reset()} style={{ background: "transparent", color: "#F3F1FF", border: "1px solid rgba(255,255,255,.2)", borderRadius: 12, padding: "12px 20px", fontSize: 15, cursor: "pointer" }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
