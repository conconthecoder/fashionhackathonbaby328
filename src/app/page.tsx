import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-black flex flex-col">
      <nav className="flex items-center justify-between px-8 py-7">
        <span className="text-white text-xs tracking-[0.25em] uppercase">FitVision</span>
        <Link
          href="/onboarding"
          className="text-[11px] tracking-widest uppercase text-white/40 hover:text-white transition-colors"
        >
          Start →
        </Link>
      </nav>

      <section className="flex-1 flex flex-col justify-center px-8 max-w-5xl mx-auto w-full pb-24">
        <h1
          className="text-white leading-[1.03] mb-8"
          style={{
            fontFamily: "var(--font-playfair, serif)",
            fontSize: "clamp(4rem, 10vw, 8.5rem)",
            fontWeight: 400,
            letterSpacing: "-0.02em",
          }}
        >
          Your aesthetic.
          <br />
          <em className="text-white/25" style={{ fontStyle: "italic" }}>
            Your anatomy.
          </em>
        </h1>

        <p className="text-white/30 text-sm mb-12 max-w-sm font-light">
          AI that matches clothes to your taste and your body — simultaneously.
        </p>

        <Link
          href="/onboarding"
          className="self-start inline-flex items-center gap-3 px-8 py-4 bg-white text-black text-xs font-semibold tracking-widest uppercase hover:bg-white/90 transition-colors"
        >
          Build Your Style DNA →
        </Link>
      </section>

      <footer className="px-8 py-7 flex items-center justify-between">
        <span className="text-[10px] tracking-widest uppercase text-white/10">Fashion Hackathon 2026</span>
        <span className="text-[10px] tracking-widest uppercase text-white/10">AI — Fit — Style</span>
      </footer>
    </main>
  );
}
