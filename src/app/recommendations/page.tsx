"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import RecommendationCard from "@/components/RecommendationCard";
import AIStyleChat from "@/components/AIStyleChat";
import Button from "@/components/ui/Button";
import type { VibeProfile, BodyProfile, StyleDNA, Recommendation } from "@/types";

const OCCASIONS = [
  "everyday",
  "date night",
  "job interview",
  "wedding guest",
  "business meeting",
  "weekend casual",
];

export default function RecommendationsPage() {
  const router = useRouter();
  const [styleDNA, setStyleDNA] = useState<StyleDNA | null>(null);
  const [vibeProfile, setVibeProfile] = useState<VibeProfile | null>(null);
  const [bodyProfile, setBodyProfile] = useState<BodyProfile | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [occasion, setOccasion] = useState("everyday");
  const [refreshing, setRefreshing] = useState(false);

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
    const parsedDNA: StyleDNA = dna ? JSON.parse(dna) : null;

    setVibeProfile(parsedVibe);
    setBodyProfile(parsedBody);
    setStyleDNA(parsedDNA);

    fetchRecommendations(parsedVibe, parsedBody, "everyday");
  }, [router]);

  const fetchRecommendations = async (
    vibe: VibeProfile,
    body: BodyProfile,
    occ: string
  ) => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vibeProfile: vibe,
          bodyProfile: body,
          occasion: occ,
          count: 6,
        }),
      });

      if (!res.ok) throw new Error("Failed to fetch recommendations");
      const { styleDNA: dna, recommendationSet } = await res.json();

      sessionStorage.setItem("styleDNA", JSON.stringify(dna));
      setStyleDNA(dna);
      setRecommendations(recommendationSet.recommendations || []);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  const handleOccasionChange = (occ: string) => {
    setOccasion(occ);
    if (vibeProfile && bodyProfile) {
      fetchRecommendations(vibeProfile, bodyProfile, occ);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border border-[#C9A84C]/30 flex items-center justify-center mx-auto mb-6">
            <div className="w-5 h-5 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-white/40 text-sm font-light">
            Finding your perfect matches...
          </p>
        </div>
      </div>
    );
  }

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
        <div className="flex items-center gap-4">
          <Link
            href="/profile"
            className="text-[11px] tracking-widest uppercase text-white/30 hover:text-white/60 transition-colors"
          >
            ← Profile
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-8 py-16">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-[1px] w-8 bg-[#C9A84C]/50" />
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#C9A84C]/70">
              Smart Recommendations
            </span>
          </div>
          <h1
            className="text-white mb-4"
            style={{
              fontFamily: "var(--font-playfair, serif)",
              fontSize: "clamp(2rem, 4vw, 3.5rem)",
              fontWeight: 400,
            }}
          >
            Curated for your
            <br />
            vibe and body.
          </h1>
          {styleDNA && (
            <p className="text-white/40 max-w-xl font-light">
              Each piece matches your{" "}
              <span className="text-[#C9A84C]/70">
                {vibeProfile?.vibeWords.join(", ")}
              </span>{" "}
              aesthetic AND fits your specific proportions — with explanations for both.
            </p>
          )}
        </div>

        {/* Occasion filter */}
        <div className="mb-10">
          <p className="label-sm mb-4">Occasion</p>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((occ) => (
              <button
                key={occ}
                onClick={() => handleOccasionChange(occ)}
                className={`px-4 py-2 text-xs tracking-widest uppercase transition-all border ${
                  occasion === occ
                    ? "border-[#C9A84C]/50 bg-[#C9A84C]/10 text-[#C9A84C]"
                    : "border-white/[0.06] text-white/30 hover:border-white/20 hover:text-white/50"
                }`}
              >
                {occ}
              </button>
            ))}
          </div>
        </div>

        {/* Recommendations grid */}
        {refreshing ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-0 border border-white/[0.06]">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] bg-[#111111] animate-pulse border-r border-b border-white/[0.06]"
              />
            ))}
          </div>
        ) : recommendations.length > 0 ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-px bg-white/[0.04]">
            {recommendations.map((rec, i) => (
              <div key={rec.id} className="bg-black">
                <RecommendationCard recommendation={rec} index={i} />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center border border-white/[0.06]">
            <p className="text-white/30 text-sm mb-6">
              No recommendations generated yet.
            </p>
            <Button
              variant="secondary"
              onClick={() =>
                vibeProfile &&
                bodyProfile &&
                fetchRecommendations(vibeProfile, bodyProfile, occasion)
              }
            >
              Generate Recommendations
            </Button>
          </div>
        )}

        {/* Refresh button */}
        {recommendations.length > 0 && (
          <div className="mt-8 text-center">
            <Button
              variant="secondary"
              onClick={() =>
                vibeProfile &&
                bodyProfile &&
                fetchRecommendations(vibeProfile, bodyProfile, occasion)
              }
              loading={refreshing}
            >
              Refresh Recommendations
            </Button>
          </div>
        )}

        {/* Chat */}
        <div className="mt-20">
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
              Ask why anything works
            </h2>
            <p className="text-white/30 text-sm mt-2 font-light">
              &ldquo;What suit cut works for my inseam?&rdquo; &ldquo;Show me something more formal&rdquo; &ldquo;Why this jacket?&rdquo;
            </p>
          </div>
          <div style={{ height: "480px" }}>
            <AIStyleChat styleDNA={styleDNA || undefined} />
          </div>
        </div>
      </div>
    </main>
  );
}
