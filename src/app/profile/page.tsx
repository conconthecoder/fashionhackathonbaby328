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

  useEffect(() => {
    const vibe = sessionStorage.getItem("vibeProfile");
    const body = sessionStorage.getItem("bodyProfile");
    const dna = sessionStorage.getItem("styleDNA");

    if (!vibe || !body) { router.push("/onboarding"); return; }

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
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vibeProfile: vibe, bodyProfile: body, count: 0 }),
      });

      if (!res.ok) throw new Error();
      const { styleDNA: dna } = await res.json();
      sessionStorage.setItem("styleDNA", JSON.stringify(dna));
      setStyleDNA(dna);
    } catch {
      const fallback: StyleDNA = {
        vibeProfile: vibe,
        bodyProfile: body,
        headline: `The ${vibe.vibeWords[0]} Profile`,
        summary: `${vibe.formalityLevel} aesthetic built around ${vibe.vibeWords.join(", ")}.`,
        keyPieces: ["Tailored trousers", "Structured blazer", "Clean dress shirt"],
        avoidPieces: ["Oversized fits", "Bulky layers"],
        colorRecommendations: body.proportions.colorUndertone === "warm"
          ? ["Navy", "Olive", "Burgundy", "Camel"]
          : ["Charcoal", "White", "Light Blue", "Gray"],
        createdAt: new Date().toISOString(),
      };
      setStyleDNA(fallback);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border border-white/10 flex items-center justify-center mx-auto mb-6">
            <div className="w-4 h-4 border-2 border-white/40 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-white/30 text-xs tracking-widest uppercase">Building your Style DNA</p>
        </div>
      </div>
    );
  }

  if (!vibeProfile || !bodyProfile || !styleDNA) return null;

  const m = bodyProfile.measurements;
  const hasBody = m && m.height;

  return (
    <main className="min-h-screen bg-black">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/[0.04]">
        <Link href="/" className="text-xs tracking-[0.2em] uppercase text-white/30 hover:text-white/60 transition-colors">
          FitVision
        </Link>
        <Link href="/recommendations" className="px-5 py-2 border border-white/20 text-white text-[11px] tracking-widest uppercase hover:bg-white hover:text-black transition-all">
          Recommendations
        </Link>
      </nav>

      <div className="max-w-7xl mx-auto px-8 py-16">
        {/* Header */}
        <div className="mb-16">
          <p className="text-[11px] tracking-[0.3em] uppercase text-white/25 mb-4">Style DNA</p>
          <h1
            className="text-white"
            style={{ fontFamily: "var(--font-playfair, serif)", fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: 400 }}
          >
            {styleDNA.headline}
          </h1>
          <p className="text-white/30 mt-4 max-w-2xl font-light leading-relaxed text-sm">
            {styleDNA.summary}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <StyleDNACard styleDNA={styleDNA} />
          </div>

          <div className="lg:col-span-2 space-y-px">
            {/* Vibe + Body */}
            <div className="grid sm:grid-cols-2 divide-x divide-white/[0.05] border border-white/[0.05]">
              <div className="p-6">
                <p className="text-[10px] tracking-widest uppercase text-white/25 mb-5">Vibe</p>
                <div className="flex gap-2 flex-wrap mb-5">
                  {vibeProfile.vibeWords.map((word) => (
                    <span key={word} className="text-xs px-3 py-1 border border-white/10 text-white/50 capitalize">
                      {word}
                    </span>
                  ))}
                </div>
                <div className="space-y-1.5 text-xs text-white/35">
                  <p><span className="text-white/15 mr-2">archetypes</span>{vibeProfile.styleArchetypes.join(", ")}</p>
                  <p><span className="text-white/15 mr-2">formality</span>{vibeProfile.formalityLevel}</p>
                </div>
                <div className="flex gap-1 mt-4">
                  {[...vibeProfile.colorPalette.primary, ...vibeProfile.colorPalette.accent].slice(0, 6).map((c, i) => (
                    <div key={i} className="w-5 h-5" style={{ backgroundColor: c }} title={c} />
                  ))}
                </div>
              </div>

              <div className="p-6">
                <p className="text-[10px] tracking-widest uppercase text-white/25 mb-5">Body</p>
                {hasBody ? (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    {[
                      { label: "height", value: heightToFeetInches(m.height) },
                      { label: "suit", value: m.suitUS || "—" },
                      { label: "waist", value: m.waist ? `${m.waist}"` : "—" },
                      { label: "inseam", value: m.inseam ? `${m.inseam}"` : "—" },
                      { label: "type", value: bodyProfile.proportions.bodyType },
                      { label: "undertone", value: bodyProfile.proportions.colorUndertone },
                    ].map((s) => (
                      <div key={s.label}>
                        <p className="text-[9px] tracking-widest uppercase text-white/20 mb-0.5">{s.label}</p>
                        <p className="text-xs font-mono text-white/60">{s.value}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>
                    <p className="text-xs text-white/25 mb-4">No measurements added.</p>
                    <Link href="/onboarding" className="text-xs tracking-widest uppercase text-white/40 underline underline-offset-4 hover:text-white/70 transition-colors">
                      Add measurements →
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Key pieces */}
            <div className="grid sm:grid-cols-2 divide-x divide-white/[0.05] border border-white/[0.05]">
              <div className="p-6">
                <p className="text-[10px] tracking-widest uppercase text-white/25 mb-4">Key Pieces</p>
                <ul className="space-y-2">
                  {styleDNA.keyPieces.map((piece) => (
                    <li key={piece} className="flex items-center gap-3 text-sm text-white/40">
                      <div className="w-1 h-1 bg-white/20 rounded-full shrink-0" />
                      {piece}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-6">
                <p className="text-[10px] tracking-widest uppercase text-white/25 mb-4">Colors</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {styleDNA.colorRecommendations.map((color) => (
                    <span key={color} className="text-xs px-2.5 py-1 border border-white/[0.07] text-white/40">
                      {color}
                    </span>
                  ))}
                </div>
                {hasBody && (
                  <p className="text-xs text-white/25 leading-relaxed">{bodyProfile.colorTheory}</p>
                )}
              </div>
            </div>

            {/* Fit analysis */}
            {hasBody && (
              <div className="p-6 border border-white/[0.05]">
                <p className="text-[10px] tracking-widest uppercase text-white/25 mb-3">Fit Analysis</p>
                <p className="text-sm text-white/35 leading-relaxed">{bodyProfile.fitAnalysis}</p>
              </div>
            )}

            {/* CTAs */}
            <div className="flex gap-3 pt-2">
              <Link href="/recommendations" className="flex-1">
                <Button variant="primary" className="w-full">See Recommendations →</Button>
              </Link>
              <Link href="/onboarding">
                <Button variant="secondary">Edit</Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Chat */}
        <div className="mt-16">
          <p className="text-[11px] tracking-[0.3em] uppercase text-white/25 mb-3">AI Stylist</p>
          <h2
            className="text-white mb-8"
            style={{ fontFamily: "var(--font-playfair, serif)", fontSize: "1.5rem", fontWeight: 400 }}
          >
            Ask anything.
          </h2>
          <div style={{ height: "480px" }}>
            <AIStyleChat styleDNA={styleDNA} />
          </div>
        </div>
      </div>
    </main>
  );
}
