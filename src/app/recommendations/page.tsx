"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import RecommendationCard from "@/components/RecommendationCard";
import type { VibeProfile, BodyProfile, StyleDNA, Recommendation, StyleInspiration } from "@/types";

const OCCASIONS = ["everyday", "date night", "interview", "wedding", "business", "weekend"];

const AESTHETIC_BACKGROUNDS: [string[], string][] = [
  [["streetwear", "urban", "grunge", "rock", "techwear"], "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1920&q=60"],
  [["old money", "preppy", "classic", "luxury"], "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1920&q=60"],
  [["dark academia", "gothic", "romantic"], "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1920&q=60"],
  [["parisian", "french", "coastal"], "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1920&q=60"],
  [["minimal", "clean", "monochrome"], "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&q=60"],
  [["bohemian", "boho", "earthy"], "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=60"],
  [["athletic", "sport", "active"], "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1920&q=60"],
  [["editorial", "avant-garde", "art"], "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=60"],
];
const DEFAULT_BG = "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920&q=60";

function getBackground(vibe: VibeProfile) {
  const str = [...vibe.vibeWords, ...vibe.styleArchetypes].join(" ").toLowerCase();
  for (const [kws, url] of AESTHETIC_BACKGROUNDS) {
    if (kws.some(k => str.includes(k))) return url;
  }
  return DEFAULT_BG;
}

function deriveColors(vibe: VibeProfile) {
  return {
    primary: vibe.colorPalette.dominant || vibe.colorPalette.primary[0] || "#888",
    secondary1: vibe.colorPalette.primary[1] || vibe.colorPalette.primary[0] || "#555",
    secondary2: vibe.colorPalette.accent[0] || vibe.colorPalette.primary[2] || "#333",
  };
}

function deriveStyleParams(vibe: VibeProfile) {
  const formalityMap: Record<string, number> = { casual: 15, "smart-casual": 42, business: 68, formal: 85, "black-tie": 100 };
  const str = [...vibe.vibeWords, ...vibe.styleArchetypes].join(" ").toLowerCase();
  const score = (words: string[]) => Math.min(95, words.filter(w => str.includes(w)).length * 38 + 18);
  return [
    { label: "Formality", value: formalityMap[vibe.formalityLevel] ?? 50 },
    { label: "Edge", value: score(["streetwear", "grunge", "rock", "techwear", "avant-garde"]) },
    { label: "Minimalism", value: score(["minimal", "clean", "monochrome", "quiet"]) },
    { label: "Classic", value: score(["old money", "preppy", "classic", "parisian", "timeless"]) },
    { label: "Boldness", value: score(["maximalist", "editorial", "avant-garde", "bold"]) },
  ];
}

async function fetchLookalikes(vibe: VibeProfile, body: BodyProfile): Promise<StyleInspiration[]> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [{
        role: "user",
        content: `Find 4 real celebrities, designers, or cultural figures whose personal style closely matches this profile.

Vibe: ${vibe.vibeWords.join(", ")}
Archetypes: ${vibe.styleArchetypes.join(", ")}
Formality: ${vibe.formalityLevel}
${body.measurements?.height ? `Body: ${body.proportions?.bodyType}, ${body.proportions?.heightCategory}` : ""}

Return ONLY a JSON array (no markdown):
[{"name":"...","role":"...","why":"One sentence — exactly why their style matches","keywords":["word1","word2","word3"]}]`
      }],
    }),
  });

  if (!res.ok || !res.body) return [];

  // Read the full streamed response
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = decoder.decode(value).split("\n");
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        if (data === "[DONE]") break;
        try { const p = JSON.parse(data); if (p.text) full += p.text; } catch { /* skip */ }
      }
    }
  }

  try {
    const cleaned = full.trim().replace(/^```json\n?/, "").replace(/\n?```$/, "");
    return JSON.parse(cleaned) as StyleInspiration[];
  } catch { return []; }
}

export default function RecommendationsPage() {
  const router = useRouter();
  const [styleDNA, setStyleDNA] = useState<StyleDNA | null>(null);
  const [vibeProfile, setVibeProfile] = useState<VibeProfile | null>(null);
  const [bodyProfile, setBodyProfile] = useState<BodyProfile | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [inspirations, setInspirations] = useState<StyleInspiration[]>([]);
  const [lookalikes, setLookalikes] = useState<StyleInspiration[]>([]);
  const [loadingLookalikes, setLoadingLookalikes] = useState(false);
  const [loading, setLoading] = useState(true);
  const [occasion, setOccasion] = useState("everyday");
  const [refreshing, setRefreshing] = useState(false);
  // undefined = not yet fetched, null = fetch failed, string = image data URL
  const [productImages, setProductImages] = useState<Record<string, string | null>>({});

  useEffect(() => {
    const vibe = sessionStorage.getItem("vibeProfile");
    const body = sessionStorage.getItem("bodyProfile");
    if (!vibe || !body) { router.push("/onboarding"); return; }

    const pv: VibeProfile = JSON.parse(vibe);
    const pb: BodyProfile = JSON.parse(body);
    const pd = sessionStorage.getItem("styleDNA");

    setVibeProfile(pv);
    setBodyProfile(pb);
    if (pd) setStyleDNA(JSON.parse(pd));

    fetchRecommendations(pv, pb, "everyday");
  }, [router]);

  const fetchRecommendations = async (vibe: VibeProfile, body: BodyProfile, occ: string) => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vibeProfile: vibe, bodyProfile: body, occasion: occ, count: 6 }),
      });
      if (!res.ok) throw new Error();
      const { styleDNA: dna, recommendationSet } = await res.json();
      sessionStorage.setItem("styleDNA", JSON.stringify(dna));
      setStyleDNA(dna);
      const recs: Recommendation[] = recommendationSet.recommendations || [];
      setRecommendations(recs);
      setInspirations(recommendationSet.inspirations || []);
      setProductImages({});

      // Generate product images in parallel (non-blocking)
      recs.forEach((rec) => {
        fetch("/api/generate-product-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: rec.product.name,
            brand: rec.product.brand,
            category: rec.product.category,
            colors: rec.product.colors,
          }),
        })
          .then(r => r.json())
          .then(({ imageDataUrl }) => {
            setProductImages(prev => ({ ...prev, [rec.id]: imageDataUrl ?? null }));
          })
          .catch(() => {
            setProductImages(prev => ({ ...prev, [rec.id]: null }));
          });
      });
    } catch (e) { console.error(e); }
    finally { setRefreshing(false); setLoading(false); }
  };

  const handleFindLookalikes = async () => {
    if (!vibeProfile || !bodyProfile) return;
    setLoadingLookalikes(true);
    const results = await fetchLookalikes(vibeProfile, bodyProfile);
    setLookalikes(results);
    setLoadingLookalikes(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-4 h-4 border-2 border-white/25 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const colors = vibeProfile ? deriveColors(vibeProfile) : null;
  const styleParams = vibeProfile ? deriveStyleParams(vibeProfile) : [];
  const bgImage = vibeProfile ? getBackground(vibeProfile) : DEFAULT_BG;

  return (
    <main className="min-h-screen bg-black">

      {/* Hero background */}
      <div className="relative h-[55vh] min-h-[400px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bgImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.92) 100%)" }} />

        <nav className="relative z-10 flex items-center justify-between px-8 py-6">
          <Link href="/" className="text-xs tracking-[0.2em] uppercase text-white/40 hover:text-white transition-colors">FitVision</Link>
          <Link href="/profile" className="text-[11px] tracking-widest uppercase text-white/25 hover:text-white/60 transition-colors">Profile →</Link>
        </nav>

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 px-8 pb-10">
          <div className="max-w-7xl mx-auto">
            <p className="text-[10px] tracking-widest uppercase text-white/30 mb-2">Your Style DNA</p>

            {/* Emotional punch line */}
            {styleDNA && (
              <p
                className="text-white mb-3"
                style={{
                  fontFamily: "var(--font-playfair, serif)",
                  fontSize: "clamp(1.6rem, 4vw, 2.8rem)",
                  fontWeight: 400,
                  fontStyle: "italic",
                  lineHeight: 1.2,
                }}
              >
                {styleDNA.headline}
              </p>
            )}

            {/* Vibe words as tags */}
            {vibeProfile && (
              <div className="flex flex-wrap gap-2 mb-5">
                {vibeProfile.vibeWords.map(w => (
                  <span
                    key={w}
                    className="text-xs px-3 py-1 capitalize font-medium"
                    style={{ background: colors ? `${colors.primary}25` : "rgba(255,255,255,0.1)", color: colors?.primary || "white", border: `1px solid ${colors?.primary || "#fff"}30` }}
                  >
                    {w}
                  </span>
                ))}
              </div>
            )}

            {/* Vibe palette */}
            {colors && (
              <div className="flex items-center gap-2">
                {[colors.primary, colors.secondary1, colors.secondary2].map((c, i) => (
                  <div key={i} className="w-5 h-5 rounded-sm border border-white/10" style={{ backgroundColor: c }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-10">

        {/* Style chart + Inspirations */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">

          {styleParams.length > 0 && colors && (
            <div className="border border-white/[0.06] bg-[#080808] p-6">
              <p className="text-[10px] tracking-widest uppercase text-white/20 mb-5">Style Profile</p>
              <div className="space-y-3">
                {styleParams.map((p) => (
                  <div key={p.label} className="flex items-center gap-4">
                    <span className="text-[10px] tracking-widest uppercase text-white/25 w-20 shrink-0">{p.label}</span>
                    <div className="flex-1 h-[2px] bg-white/[0.05]">
                      <div className="h-full" style={{ width: `${p.value}%`, backgroundColor: colors.primary, transition: "width 1s ease" }} />
                    </div>
                    <span className="text-[10px] font-mono text-white/15 w-6 text-right">{p.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Inspirations from recs */}
          {inspirations.length > 0 && colors && (
            <div className="border border-white/[0.06] bg-[#080808] p-6">
              <p className="text-[10px] tracking-widest uppercase text-white/20 mb-5">Style Icons</p>
              <div className="space-y-4">
                {inspirations.slice(0, 3).map((p) => (
                  <div key={p.name} className="flex gap-3 items-start">
                    <div
                      className="w-7 h-7 rounded flex items-center justify-center text-[11px] font-bold text-black shrink-0"
                      style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary2})` }}
                    >
                      {p.name[0]}
                    </div>
                    <div>
                      <div className="flex items-baseline gap-2 mb-0.5">
                        <p className="text-sm text-white/70 font-medium">{p.name}</p>
                        <p className="text-[9px] tracking-widest uppercase text-white/20">{p.role}</p>
                      </div>
                      <p className="text-xs text-white/30">{p.why}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Find Lookalikes */}
        <div className="mb-8">
          {lookalikes.length === 0 ? (
            <button
              onClick={handleFindLookalikes}
              disabled={loadingLookalikes}
              className="flex items-center gap-3 px-6 py-3 border border-white/10 text-white/40 text-xs tracking-widest uppercase hover:border-white/25 hover:text-white/70 transition-all disabled:opacity-30"
            >
              {loadingLookalikes ? (
                <>
                  <div className="w-3 h-3 border border-white/40 border-t-transparent rounded-full animate-spin" />
                  Finding lookalikes...
                </>
              ) : "Find Lookalikes →"}
            </button>
          ) : (
            <div className="border border-white/[0.06] bg-[#080808] p-6">
              <div className="flex items-center justify-between mb-5">
                <p className="text-[10px] tracking-widest uppercase text-white/20">Lookalikes</p>
                <button onClick={() => setLookalikes([])} className="text-[9px] tracking-widest uppercase text-white/15 hover:text-white/40 transition-colors">Clear</button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {lookalikes.map((p) => (
                  <div key={p.name} className="flex gap-3 items-start border border-white/[0.05] p-4">
                    <div
                      className="w-8 h-8 rounded flex items-center justify-center text-xs font-bold text-black shrink-0"
                      style={{ background: colors ? `linear-gradient(135deg, ${colors.primary}, ${colors.secondary1})` : "#888" }}
                    >
                      {p.name[0]}
                    </div>
                    <div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <p className="text-sm text-white/70 font-medium">{p.name}</p>
                        <p className="text-[9px] tracking-widest uppercase text-white/20">{p.role}</p>
                      </div>
                      <p className="text-xs text-white/30 mb-2">{p.why}</p>
                      <div className="flex flex-wrap gap-1">
                        {p.keywords.slice(0, 3).map(k => (
                          <span key={k} className="text-[9px] px-2 py-0.5 border border-white/[0.07] text-white/25">{k}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Occasion filter */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              onClick={() => { setOccasion(occ); if (vibeProfile && bodyProfile) fetchRecommendations(vibeProfile, bodyProfile, occ); }}
              className="px-4 py-1.5 text-[11px] tracking-widest uppercase border transition-all"
              style={occasion === occ && colors
                ? { borderColor: `${colors.primary}55`, color: colors.primary, backgroundColor: `${colors.primary}10` }
                : { borderColor: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.22)" }
              }
            >
              {occ}
            </button>
          ))}
        </div>

        {/* Grid */}
        {refreshing ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-px bg-white/[0.02]">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-[3/4] bg-[#0a0a0a] animate-pulse" />)}
          </div>
        ) : recommendations.length > 0 ? (
          <>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-px" style={{ backgroundColor: colors ? `${colors.primary}06` : "rgba(255,255,255,0.015)" }}>
              {recommendations.map((rec, i) => (
                <div key={rec.id} className="bg-[#080808]">
                  <RecommendationCard
                    recommendation={rec}
                    index={i}
                    accentColor={colors?.primary}
                    generatedImageUrl={rec.id in productImages ? productImages[rec.id] ?? undefined : undefined}
                    imageLoading={!(rec.id in productImages)}
                  />
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => vibeProfile && bodyProfile && fetchRecommendations(vibeProfile, bodyProfile, occasion)}
                disabled={refreshing}
                className="px-8 py-3 border border-white/08 text-white/25 text-xs tracking-widest uppercase hover:border-white/20 hover:text-white/55 transition-colors"
              >
                Refresh
              </button>
            </div>
          </>
        ) : (
          <div className="py-20 text-center border border-white/[0.04]">
            <p className="text-white/18 text-sm mb-5">No recommendations yet.</p>
            <button onClick={() => vibeProfile && bodyProfile && fetchRecommendations(vibeProfile, bodyProfile, occasion)} className="px-6 py-3 border border-white/12 text-white/35 text-xs tracking-widest uppercase hover:border-white/25 hover:text-white/65 transition-colors">
              Generate
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
