import Link from "next/link";

const STEPS = [
  {
    number: "01",
    title: "Vibe Profile",
    description:
      "Upload your moodboard. Pick 3 words that define your aesthetic. AI extracts your color palette, silhouette preferences, and style archetypes.",
  },
  {
    number: "02",
    title: "Body Science",
    description:
      "Enter your measurements like a model's comp card. We calculate proportions, map to real brand sizing, and apply color theory to your natural features.",
  },
  {
    number: "03",
    title: "Style DNA",
    description:
      "Both layers merge into a Style DNA card — your complete style identity with product recommendations that fit your vibe and your body.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-black">

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 bg-black/90 backdrop-blur-xl border-b border-white/[0.04]">
        <span className="text-white text-xs font-medium tracking-[0.25em] uppercase">
          FitVision
        </span>
        <div className="hidden md:flex items-center gap-10">
          <Link href="#how" className="text-[11px] tracking-widest uppercase text-white/30 hover:text-white/60 transition-colors">
            How it works
          </Link>
          <Link href="#science" className="text-[11px] tracking-widest uppercase text-white/30 hover:text-white/60 transition-colors">
            The Science
          </Link>
        </div>
        <Link
          href="/onboarding"
          className="px-5 py-2 border border-white/20 text-white text-[11px] font-medium tracking-widest uppercase hover:bg-white hover:text-black transition-all"
        >
          Get Started
        </Link>
      </nav>

      {/* Hero */}
      <section className="min-h-screen flex flex-col justify-center pt-24 pb-16 px-8 max-w-7xl mx-auto">
        <div className="max-w-3xl">
          <p className="text-[11px] tracking-[0.3em] uppercase text-white/30 mb-10">
            Style Intelligence Platform
          </p>
          <h1
            className="text-white leading-[1.05] mb-8"
            style={{
              fontFamily: "var(--font-playfair, serif)",
              fontSize: "clamp(3.5rem, 8vw, 7rem)",
              fontWeight: 400,
              letterSpacing: "-0.02em",
            }}
          >
            Your aesthetic.
            <br />
            <em className="text-white/40" style={{ fontStyle: "italic" }}>
              Your anatomy.
            </em>
          </h1>
          <p className="text-white/35 text-base max-w-lg leading-relaxed mb-12 font-light">
            Most fashion apps recommend clothes you&apos;ll never wear — they don&apos;t match your taste,
            or they don&apos;t fit your body. FitVision solves both at once.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-3 px-8 py-4 bg-white text-black text-xs font-semibold tracking-widest uppercase hover:bg-white/90 transition-colors"
            >
              Build Your Style DNA
              <span>→</span>
            </Link>
            <Link
              href="#how"
              className="inline-flex items-center px-8 py-4 border border-white/10 text-white/40 text-xs tracking-widest uppercase hover:border-white/20 hover:text-white/60 transition-colors"
            >
              See How It Works
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-28 pt-10 border-t border-white/[0.05] grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: "4", label: "AI Agents" },
            { value: "∞", label: "Style Profiles" },
            { value: "100+", label: "Brands Mapped" },
            { value: "0", label: "Wasted Recs" },
          ].map((s) => (
            <div key={s.label}>
              <p
                className="text-3xl font-light text-white mb-1"
                style={{ fontFamily: "var(--font-playfair, serif)" }}
              >
                {s.value}
              </p>
              <p className="text-[10px] tracking-widest uppercase text-white/25">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-32 border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-8">
          <p className="text-[11px] tracking-[0.3em] uppercase text-white/25 mb-4">How It Works</p>
          <h2
            className="text-white mb-20"
            style={{
              fontFamily: "var(--font-playfair, serif)",
              fontSize: "clamp(2rem, 4vw, 3rem)",
              fontWeight: 400,
            }}
          >
            Three layers.
            <br />
            One perfect fit.
          </h2>

          <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.05] border border-white/[0.05]">
            {STEPS.map((step) => (
              <div key={step.number} className="p-10 group hover:bg-white/[0.015] transition-colors">
                <span className="text-[10px] tracking-widest uppercase text-white/20 font-mono">
                  {step.number}
                </span>
                <h3
                  className="text-xl text-white mt-8 mb-4"
                  style={{ fontFamily: "var(--font-playfair, serif)", fontWeight: 400 }}
                >
                  {step.title}
                </h3>
                <p className="text-sm text-white/35 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Body Science */}
      <section id="science" className="py-32 border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-8 grid md:grid-cols-2 gap-20 items-start">
          <div>
            <p className="text-[11px] tracking-[0.3em] uppercase text-white/25 mb-6">The Differentiator</p>
            <h2
              className="text-white mb-6"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                fontWeight: 400,
                lineHeight: 1.15,
              }}
            >
              Body science,
              <br />
              not body shame.
            </h2>
            <p className="text-white/35 leading-relaxed mb-10 font-light text-sm">
              Professional stylists have always known that fit is science. Torso-to-leg ratios,
              shoulder-to-waist proportions, color theory from your natural features — we codify
              all of it and apply it to every recommendation.
            </p>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-3 text-white/50 text-xs tracking-widest uppercase hover:text-white transition-colors"
            >
              Enter Your Measurements <span>→</span>
            </Link>
          </div>

          {/* Data card */}
          <div className="border border-white/[0.06] bg-[#080808]">
            <div className="px-6 py-4 border-b border-white/[0.06]">
              <p className="text-[10px] tracking-widest uppercase text-white/25">
                Sample Body Analysis
              </p>
            </div>
            <div className="divide-y divide-white/[0.04]">
              {[
                { label: "Height", value: "6'1.5\"", note: "Tall frame — need long cuts" },
                { label: "Waist", value: "30\"", note: "Slim — tailored fits are your go-to" },
                { label: "Suit", value: "38R / 48EU", note: "Athletic slim — narrow shoulder fit" },
                { label: "Inseam", value: "33\"", note: "Long legs — high-rise trousers work" },
                { label: "Undertone", value: "Warm", note: "Navy, olive, burgundy all work" },
              ].map((row) => (
                <div key={row.label} className="flex items-start gap-4 px-6 py-4">
                  <span className="text-[10px] tracking-widest uppercase text-white/25 w-16 shrink-0 pt-0.5">
                    {row.label}
                  </span>
                  <span className="text-sm font-mono text-white/80 w-24 shrink-0">
                    {row.value}
                  </span>
                  <span className="text-xs text-white/35">{row.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 border-t border-white/[0.04]">
        <div className="max-w-2xl mx-auto px-8 text-center">
          <h2
            className="text-white mb-6"
            style={{
              fontFamily: "var(--font-playfair, serif)",
              fontSize: "clamp(2.5rem, 5vw, 4rem)",
              fontWeight: 400,
              lineHeight: 1.1,
            }}
          >
            Your style profile
            <br />
            awaits.
          </h2>
          <p className="text-white/30 text-sm mb-12 font-light">
            5 minutes. A lifetime of better recommendations.
          </p>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-4 px-10 py-5 bg-white text-black font-semibold text-xs tracking-widest uppercase hover:bg-white/90 transition-colors"
          >
            Build Your Style DNA <span className="text-base">→</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-10 px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span className="text-[11px] tracking-[0.2em] uppercase text-white/20">FitVision</span>
          <p className="text-[11px] text-white/15">Built at Fashion Hackathon 2026</p>
        </div>
      </footer>

    </main>
  );
}
