import Link from "next/link";

const FEATURES = [
  {
    number: "01",
    title: "Vibe Profile",
    subtitle: "The Aesthetic Layer",
    description:
      "Upload your moodboard. Pick 3 words that define your aesthetic. Our AI extracts your color palette, silhouette preferences, and style archetypes.",
    detail: "Pinterest · Instagram · Editorial",
  },
  {
    number: "02",
    title: "Body Science",
    subtitle: "The Fit Layer",
    description:
      "Enter your measurements like a comp card. We calculate your proportions, map to real brand sizing, and apply color theory to your natural features.",
    detail: "Proportions · Brand Mapping · Color Theory",
  },
  {
    number: "03",
    title: "Style DNA",
    subtitle: "The Merge",
    description:
      "We combine both layers to generate a Style DNA card — your complete style identity with specific product recommendations that fit both your vibe and your body.",
    detail: "Specific · Reasoned · Shoppable",
  },
];

const STATS = [
  { value: "4", label: "AI Agents" },
  { value: "∞", label: "Style Profiles" },
  { value: "100+", label: "Brands Mapped" },
  { value: "0", label: "Wasted Recs" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-black">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5 border-b border-white/[0.04] bg-black/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 bg-[#C9A84C]" />
          <span
            className="text-white text-sm font-medium tracking-[0.15em] uppercase"
            style={{ fontFamily: "var(--font-playfair, serif)" }}
          >
            FitVision
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <Link
            href="#features"
            className="text-[11px] tracking-widest uppercase text-white/40 hover:text-white/70 transition-colors"
          >
            How it works
          </Link>
          <Link
            href="#science"
            className="text-[11px] tracking-widest uppercase text-white/40 hover:text-white/70 transition-colors"
          >
            The Science
          </Link>
        </div>
        <Link
          href="/onboarding"
          className="px-5 py-2 bg-[#C9A84C] text-black text-[11px] font-semibold tracking-widest uppercase hover:bg-[#E8C97A] transition-colors"
        >
          Build Your Profile
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-20">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, #ffffff 0px, #ffffff 1px, transparent 1px, transparent 80px), repeating-linear-gradient(90deg, #ffffff 0px, #ffffff 1px, transparent 1px, transparent 80px)",
          }}
        />

        {/* Gradient orb */}
        <div
          className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full blur-[120px] opacity-10"
          style={{ background: "radial-gradient(circle, #C9A84C, transparent)" }}
        />

        <div className="relative max-w-7xl mx-auto px-8 py-24 w-full">
          <div className="max-w-4xl">
            {/* Eyebrow */}
            <div className="flex items-center gap-4 mb-10">
              <div className="h-[1px] w-12 bg-[#C9A84C]/50" />
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#C9A84C]/70">
                Style Intelligence Platform
              </span>
            </div>

            {/* Headline */}
            <h1
              className="text-white leading-[1.03] mb-8"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "clamp(3.2rem, 8vw, 7.5rem)",
                fontWeight: 400,
                letterSpacing: "-0.02em",
              }}
            >
              Your aesthetic.
              <br />
              <em
                style={{
                  background: "linear-gradient(135deg, #C9A84C, #E8C97A, #C9A84C)",
                  backgroundSize: "200% auto",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  animation: "shimmer 4s linear infinite",
                  fontStyle: "italic",
                }}
              >
                Your anatomy.
              </em>
            </h1>

            <p className="text-white/50 text-lg max-w-xl leading-relaxed mb-12 font-light">
              Most fashion apps recommend clothes you&apos;ll never wear — either
              they don&apos;t match your taste, or they don&apos;t fit your body.
              FitVision solves both.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-3 px-8 py-4 bg-[#C9A84C] text-black text-sm font-semibold tracking-widest uppercase hover:bg-[#E8C97A] transition-colors"
              >
                Build Your Style DNA
                <span>→</span>
              </Link>
              <Link
                href="#features"
                className="inline-flex items-center gap-3 px-8 py-4 border border-white/10 text-white/60 text-sm tracking-widest uppercase hover:border-white/20 hover:text-white/80 transition-colors"
              >
                See How It Works
              </Link>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-24 pt-12 border-t border-white/[0.06] grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p
                  className="text-4xl font-light text-white mb-1"
                  style={{ fontFamily: "var(--font-playfair, serif)" }}
                >
                  {stat.value}
                </p>
                <p className="text-[10px] tracking-widest uppercase text-white/30">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-32 border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-8">
          <div className="mb-16">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-[1px] w-8 bg-[#C9A84C]/50" />
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#C9A84C]/70">
                How It Works
              </span>
            </div>
            <h2
              className="text-white"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "clamp(2rem, 4vw, 3.5rem)",
                fontWeight: 400,
              }}
            >
              Three layers.
              <br />
              One perfect fit.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-0 border border-white/[0.06]">
            {FEATURES.map((feature, i) => (
              <div
                key={feature.number}
                className={`p-8 ${i < 2 ? "border-r border-white/[0.06]" : ""} hover:bg-white/[0.01] transition-colors group`}
              >
                <div className="flex items-start justify-between mb-8">
                  <span className="text-5xl font-mono text-white/[0.04]">
                    {feature.number}
                  </span>
                  <span className="text-[10px] tracking-widest uppercase text-[#C9A84C]/50">
                    {feature.subtitle}
                  </span>
                </div>
                <h3
                  className="text-2xl text-white mb-4 group-hover:text-[#E8C97A] transition-colors"
                  style={{ fontFamily: "var(--font-playfair, serif)", fontWeight: 400 }}
                >
                  {feature.title}
                </h3>
                <p className="text-sm text-white/40 leading-relaxed mb-6">
                  {feature.description}
                </p>
                <p className="text-[10px] tracking-widest uppercase text-white/20">
                  {feature.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Body Science Section */}
      <section id="science" className="py-32 border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className="h-[1px] w-8 bg-[#C9A84C]/50" />
                <span className="text-[10px] tracking-[0.3em] uppercase text-[#C9A84C]/70">
                  The Differentiator
                </span>
              </div>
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
              <p className="text-white/50 leading-relaxed mb-8 font-light">
                Professional stylists have always known that fit is science. Torso-to-leg ratios,
                shoulder-to-waist proportions, color theory from your natural features — we codify
                all of it and apply it to your recommendations.
              </p>
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-3 px-6 py-3 border border-[#C9A84C]/30 text-[#C9A84C] text-xs tracking-widest uppercase hover:bg-[#C9A84C]/10 transition-colors"
              >
                Enter Your Measurements
              </Link>
            </div>

            {/* Sample breakdown */}
            <div className="border border-white/[0.06] bg-[#0a0a0a]">
              <div className="px-6 py-4 border-b border-white/[0.06]">
                <p className="text-[10px] tracking-widest uppercase text-white/30">
                  Sample Body Analysis
                </p>
              </div>
              <div className="p-6 space-y-0">
                {[
                  { label: "Height", value: "6'1.5\"", note: "Tall frame — need 'long' cuts" },
                  { label: "Waist", value: "30\"", note: "Slim — tailored fits are your go-to" },
                  { label: "Suit", value: "38R / 48EU", note: "Athletic slim — narrow shoulder fit" },
                  { label: "Inseam", value: "33\"", note: "Long legs — high-waist trousers work" },
                  { label: "Undertone", value: "Warm", note: "Navy, olive, burgundy all work" },
                ].map((row, i) => (
                  <div
                    key={row.label}
                    className={`flex items-start gap-4 py-3.5 ${i < 4 ? "border-b border-white/[0.04]" : ""}`}
                  >
                    <span className="text-[10px] tracking-widest uppercase text-white/30 w-16 shrink-0 pt-0.5">
                      {row.label}
                    </span>
                    <span className="text-sm font-mono text-[#C9A84C] w-20 shrink-0">
                      {row.value}
                    </span>
                    <span className="text-xs text-white/40">{row.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 border-t border-white/[0.04]">
        <div className="max-w-3xl mx-auto px-8 text-center">
          <h2
            className="text-white mb-6"
            style={{
              fontFamily: "var(--font-playfair, serif)",
              fontSize: "clamp(2.5rem, 5vw, 4.5rem)",
              fontWeight: 400,
              lineHeight: 1.1,
            }}
          >
            Your style profile
            <br />
            awaits.
          </h2>
          <p className="text-white/40 text-lg mb-12 font-light">
            5 minutes. Lifetime of better recommendations.
          </p>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-4 px-10 py-5 bg-[#C9A84C] text-black font-semibold text-sm tracking-widest uppercase hover:bg-[#E8C97A] transition-colors"
          >
            Build Your Style DNA
            <span className="text-xl">→</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-10 px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#C9A84C]" />
            <span className="text-[11px] tracking-[0.2em] uppercase text-white/30">
              FitVision
            </span>
          </div>
          <p className="text-[11px] text-white/20">
            Built at Fashion Hackathon 2026
          </p>
        </div>
      </footer>
    </main>
  );
}
