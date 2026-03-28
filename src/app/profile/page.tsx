"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StyleDNACard from "@/components/StyleDNACard";
import AIStyleChat from "@/components/AIStyleChat";
import Button from "@/components/ui/Button";
import type { VibeProfile, BodyProfile, StyleDNA } from "@/types";
import { heightToFeetInches } from "@/lib/utils";

export default function ProfilePage() {
  const router = useRouter();
  const [vibeProfile, setVibeProfile] = useState<VibeProfile | null>(null);
  const [bodyProfile, setBodyProfile] = useState<BodyProfile | null>(null);
  const [styleDNA, setStyleDNA] = useState<StyleDNA | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const vibe = sessionStorage.getItem("vibeProfile");
    const body = sessionStorage.getItem("bodyProfile");
    const dna = sessionStorage.getItem("styleDNA");

    if (!vibe || !body) {
      router.push("/onboarding");
      return;
    }

    const parsedVibe: VibeProfile = JSON.parse(vibe);
    const parsedBody: BodyProfile = JSON.parse(body);
    setVibeProfile(parsedVibe);
    setBodyProfile(parsedBody);

    if (dna) {
      setStyleDNA(JSON.parse(dna));
      setLoading(false);
    } else {
      generateStyleDNA(parsedVibe, parsedBody);
    }
  }, [router]);

  const generateStyleDNA = async (vibe: VibeProfile, body: BodyProfile) => {
    setGenerating(true);
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vibeProfile: vibe,
          bodyProfile: body,
          count: 0,
        }),
      });

      if (!res.ok) throw new Error("Failed to generate Style DNA");
      const { styleDNA: dna } = await res.json();

      sessionStorage.setItem("styleDNA", JSON.stringify(dna));
      setStyleDNA(dna);
    } catch (e) {
      console.error(e);
      const fallbackDNA: StyleDNA = {
        vibeProfile: vibe,
        bodyProfile: body,
        headline: `The ${vibe.vibeWords[0]} Profile`,
        summary: `A ${vibe.formalityLevel} aesthetic built around ${vibe.vibeWords.join(", ")}. ${body.fitAnalysis}`,
        keyPieces: ["Tailored trousers", "Structured blazer", "Clean dress shirt"],
        avoidPieces: ["Oversized fits", "Bulky layers"],
        colorRecommendations: body.proportions.colorUndertone === "warm"
          ? ["Navy", "Olive", "Burgundy", "Camel"]
          : ["Charcoal", "White", "Light Blue", "Gray"],
        createdAt: new Date().toISOString(),
      };
      setStyleDNA(fallbackDNA);
    } finally {
      setGenerating(false);
      setLoading(false);
    }
  };

  if (loading || generating) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border border-[#C9A84C]/30 flex items-center justify-center mx-auto mb-6">
            <div className="w-5 h-5 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-white/40 text-sm font-light">Building your Style DNA...</p>
        </div>
      </div>
    );
  }

  if (!vibeProfile || !bodyProfile || !styleDNA) return null;

  const m = bodyProfile.measurements;

  return (
    <main className="min-h-screen bg-black">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/[0.04]">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-4 h-4 bg-[#C9A84C]" />
          <span
            className="text-sm tracking-[0.15em] uppercase text-white/60"
            style={{ fontFamily: "var(--font-playfair, serif)" }}
          >
            FitVision
          </span>
        </Link>
        <Link
          href="/recommendations"
          className="px-5 py-2 bg-[#C9A84C] text-black text-[11px] font-semibold tracking-widest uppercase hover:bg-[#E8C97A] transition-colors"
        >
          See Recommendations
        </Link>
      </nav>

      <div className="max-w-7xl mx-auto px-8 py-16">
        {/* Header */}
        <div className="mb-16">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-[1px] w-8 bg-[#C9A84C]/50" />
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#C9A84C]/70">
              Your Style DNA
            </span>
          </div>
          <h1
            className="text-white"
            style={{
              fontFamily: "var(--font-playfair, serif)",
              fontSize: "clamp(2.5rem, 5vw, 4rem)",
              fontWeight: 400,
            }}
          >
            {styleDNA.headline}
          </h1>
          <p className="text-white/40 mt-4 max-w-2xl font-light leading-relaxed">
            {styleDNA.summary}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: DNA Card */}
          <div className="lg:col-span-1">
            <StyleDNACard styleDNA={styleDNA} />
          </div>

          {/* Right: Analysis + Chat */}
          <div className="lg:col-span-2 space-y-8">
            {/* Vibe + Body summary */}
            <div className="grid sm:grid-cols-2 gap-0 border border-white/[0.06]">
              {/* Vibe */}
              <div className="p-6 border-r border-white/[0.06]">
                <p className="label-sm mb-5">Vibe Profile</p>
                <div className="flex gap-2 mb-4">
                  {vibeProfile.vibeWords.map((word, i) => (
                    <span
                      key={word}
                      className="text-xs px-3 py-1 border border-[#C9A84C]/20 text-[#C9A84C]/70 capitalize"
                    >
                      {word}
                    </span>
                  ))}
                </div>
                <div className="space-y-2 text-xs text-white/40">
                  <p>
                    <span className="text-white/20 mr-2">Archetypes</span>
                    {vibeProfile.styleArchetypes.join(", ")}
                  </p>
                  <p>
                    <span className="text-white/20 mr-2">Formality</span>
                    {vibeProfile.formalityLevel}
                  </p>
                </div>
                {/* Color palette */}
                <div className="flex gap-1 mt-4">
                  {[...vibeProfile.colorPalette.primary, ...vibeProfile.colorPalette.accent]
                    .slice(0, 6)
                    .map((c, i) => (
                      <div
                        key={i}
                        className="w-6 h-6 border border-black/20"
                        style={{ backgroundColor: c }}
                        title={c}
                      />
                    ))}
                </div>
              </div>

              {/* Body */}
              <div className="p-6">
                <p className="label-sm mb-5">Body Profile</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {[
                    { label: "Height", value: heightToFeetInches(m.height) },
                    { label: "Suit", value: `${m.suitUS}` },
                    { label: "Waist", value: `${m.waist}"` },
                    { label: "Inseam", value: `${m.inseam}"` },
                    { label: "Body Type", value: bodyProfile.proportions.bodyType },
                    { label: "Undertone", value: bodyProfile.proportions.colorUndertone },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="text-[9px] tracking-widest uppercase text-white/20 mb-0.5">
                        {stat.label}
                      </p>
                      <p className="text-xs font-mono text-[#C9A84C]">{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Key pieces + avoid */}
            <div className="grid sm:grid-cols-2 gap-0 border border-white/[0.06]">
              <div className="p-6 border-r border-white/[0.06]">
                <p className="label-sm mb-4">Key Pieces</p>
                <ul className="space-y-2">
                  {styleDNA.keyPieces.map((piece) => (
                    <li key={piece} className="flex items-center gap-3 text-sm text-white/50">
                      <div className="w-1 h-1 bg-[#C9A84C] rounded-full shrink-0" />
                      {piece}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-6">
                <p className="label-sm mb-4">Colors for You</p>
                <div className="flex flex-wrap gap-2">
                  {styleDNA.colorRecommendations.map((color) => (
                    <span
                      key={color}
                      className="text-xs px-3 py-1 border border-white/[0.06] text-white/50"
                    >
                      {color}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-xs text-white/30 leading-relaxed">
                  {bodyProfile.colorTheory}
                </p>
              </div>
            </div>

            {/* Fit analysis */}
            <div className="p-6 border border-white/[0.06] bg-[#0a0a0a]">
              <p className="label-sm mb-3">Fit Analysis</p>
              <p className="text-sm text-white/40 leading-relaxed">
                {bodyProfile.fitAnalysis}
              </p>
            </div>

            {/* CTA */}
            <div className="flex gap-4">
              <Link href="/recommendations" className="flex-1">
                <Button variant="gold" className="w-full">
                  See My Recommendations →
                </Button>
              </Link>
              <Link href="/onboarding">
                <Button variant="secondary">Edit Profile</Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Chat section */}
        <div className="mt-16">
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-[1px] w-8 bg-[#C9A84C]/50" />
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#C9A84C]/70">
                AI Stylist
              </span>
            </div>
            <h2
              className="text-white"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "1.75rem",
                fontWeight: 400,
              }}
            >
              Ask your stylist
            </h2>
          </div>
          <div style={{ height: "500px" }}>
            <AIStyleChat styleDNA={styleDNA} />
          </div>
        </div>
      </div>
    </main>
  );
}
