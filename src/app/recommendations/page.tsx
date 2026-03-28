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

    // Auto-fetch lookalikes in parallel
    setLoadingLookalikes(true);
    fetchLookalikes(pv, pb).then(results => {
      setLookalikes(results);
      setLoadingLookalikes(false);
    });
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
    <main className="min-h-screen bg-[#060606]">

      {/* Hero — Unsplash photo */}
      <div className="relative h-[58vh] min-h-[420px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bgImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(6,6,6,0.85) 100%)" }} />

        <nav className="relative z-10 flex items-center justify-between px-8 py-6">
          <Link href="/" className="text-xs tracking-[0.2em] uppercase text-white/50 hover:text-white transition-colors">FitVision</Link>
          <Link href="/profile" className="text-[11px] tracking-widest uppercase text-white/30 hover:text-white/70 transition-colors">Profile →</Link>
        </nav>

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 px-8 pb-12">
          <div className="max-w-7xl mx-auto">
            <p className="text-[10px] tracking-[0.3em] uppercase mb-4" style={{ color: colors ? `${colors.primary}dd` : "rgba(255,255,255,0.45)" }}>
              Style DNA
            </p>

            {styleDNA && (
              <p
                className="mb-4"
                style={{
                  fontFamily: "var(--font-playfair, serif)",
                  fontSize: "clamp(2rem, 5vw, 3.4rem)",
                  fontWeight: 400,
                  fontStyle: "italic",
                  lineHeight: 1.15,
                  color: "#fff",
                  textShadow: "0 2px 30px rgba(0,0,0,0.9)",
                  letterSpacing: "-0.01em",
                }}
              >
                {styleDNA.headline}
              </p>
            )}

            {styleDNA?.summary && (
              <p className="text-white/60 text-sm mb-5 max-w-lg" style={{ fontWeight: 300, textShadow: "0 1px 8px rgba(0,0,0,0.8)" }}>
                {styleDNA.summary}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {vibeProfile?.vibeWords.map(w => (
                <span
                  key={w}
                  className="text-xs px-3 py-1.5 capitalize font-semibold tracking-wide"
                  style={{
                    background: colors ? `${colors.primary}30` : "rgba(255,255,255,0.12)",
                    color: "#fff",
                    border: `1px solid rgba(255,255,255,0.25)`,
                    backdropFilter: "blur(10px)",
                  }}
                >
                  {w}
                </span>
              ))}
              {colors && [colors.primary, colors.secondary1, colors.secondary2].map((c, i) => (
                <div key={i} className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: c, boxShadow: `0 0 8px ${c}80` }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content — vivid synthesized gradient */}
      <div
        style={colors ? {
          background: `
            radial-gradient(ellipse 110% 55% at -5% 10%, ${colors.primary}32 0%, transparent 48%),
            radial-gradient(ellipse 90% 70% at 105% 40%, ${colors.secondary1}28 0%, transparent 48%),
            radial-gradient(ellipse 80% 90% at 45% 105%, ${colors.secondary2}24 0%, transparent 50%),
            radial-gradient(ellipse 60% 40% at 60% 5%, ${colors.secondary1}14 0%, transparent 40%),
            #060606
          `,
        } : { background: "#060606" }}
      >
      <div className="max-w-7xl mx-auto px-8 py-10">

        {/* Style chart + Inspirations */}
        <div className="grid md:grid-cols-2 gap-3 mb-6">

          {styleParams.length > 0 && colors && (
            // Gradient border wrapper
            <div className="p-px" style={{ background: `linear-gradient(135deg, ${colors.primary}50, ${colors.secondary1}25, ${colors.secondary2}30)` }}>
              <div className="p-6 h-full" style={{ background: "#0a0a0a" }}>
                <p className="t-label mb-5" style={{ color: colors.primary }}>Style Profile</p>
                <div className="space-y-4">
                  {styleParams.map((p) => (
                    <div key={p.label} className="flex items-center gap-4">
                      <span className="t-label text-white/45 w-20 shrink-0">{p.label}</span>
                      <div className="flex-1 h-px bg-white/[0.08]">
                        <div className="h-full" style={{ width: `${p.value}%`, background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary1})`, transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)", boxShadow: `0 0 8px ${colors.primary}50` }} />
                      </div>
                      <span className="t-mono text-white/30 w-6 text-right">{p.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {inspirations.length > 0 && colors && (
            <div className="p-px" style={{ background: `linear-gradient(135deg, ${colors.secondary2}40, ${colors.primary}25, ${colors.secondary1}35)` }}>
              <div className="p-6 h-full" style={{ background: "#0a0a0a" }}>
                <p className="t-label mb-5" style={{ color: colors.primary }}>Style Icons</p>
                <div className="space-y-5">
                  {inspirations.slice(0, 3).map((p) => (
                    <div key={p.name} className="flex gap-3 items-start">
                      <div
                        className="w-8 h-8 flex items-center justify-center text-xs font-semibold text-black shrink-0"
                        style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary2})` }}
                      >
                        {p.name[0]}
                      </div>
                      <div>
                        <p className="text-sm text-white font-medium mb-0.5" style={{ fontFamily: "var(--font-sans)" }}>{p.name}
                          <span className="t-label text-white/30 ml-2">{p.role}</span>
                        </p>
                        <p className="t-body text-white/55">{p.why}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Lookalikes */}
        <div className="mb-8">
          <div className="p-px" style={{ background: colors ? `linear-gradient(135deg, ${colors.secondary1}40, ${colors.primary}20, ${colors.secondary2}35, ${colors.primary}30)` : "rgba(255,255,255,0.08)" }}>
            <div style={{ background: "#0a0a0a" }} className="p-6">
              <p className="t-label mb-5" style={{ color: colors?.primary || "rgba(255,255,255,0.4)" }}>Lookalikes</p>
              {loadingLookalikes ? (
                <div className="flex items-center gap-3 text-white/40 t-body">
                  <div className="w-3 h-3 border border-white/25 border-t-transparent rounded-full animate-spin" />
                  Finding your style twins...
                </div>
              ) : lookalikes.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-px" style={{ background: colors ? `${colors.primary}18` : "rgba(255,255,255,0.04)" }}>
                  {lookalikes.map((p) => (
                    <div key={p.name} className="flex gap-3 items-start p-4" style={{ background: "#0c0c0c" }}>
                      <div
                        className="w-9 h-9 flex items-center justify-center text-xs font-semibold text-black shrink-0"
                        style={{ background: colors ? `linear-gradient(135deg, ${colors.primary}, ${colors.secondary1})` : "#888" }}
                      >
                        {p.name[0]}
                      </div>
                      <div>
                        <p className="text-sm text-white font-medium mb-0.5" style={{ fontFamily: "var(--font-sans)" }}>{p.name}
                          <span className="t-label text-white/30 ml-2">{p.role}</span>
                        </p>
                        <p className="t-body text-white/55 mb-2">{p.why}</p>
                        <div className="flex flex-wrap gap-1">
                          {p.keywords.slice(0, 3).map(k => (
                            <span key={k} className="t-label px-2 py-0.5 text-white/35" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>{k}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="t-body text-white/30">No lookalikes found.</p>
              )}
            </div>
          </div>
        </div>

        {/* Occasion filter */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              onClick={() => { setOccasion(occ); if (vibeProfile && bodyProfile) fetchRecommendations(vibeProfile, bodyProfile, occ); }}
              className="px-4 py-1.5 t-label transition-all"
              style={occasion === occ && colors
                ? { borderColor: `${colors.primary}80`, color: colors.primary, backgroundColor: `${colors.primary}18`, border: `1px solid ${colors.primary}80` }
                : { border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.40)" }
              }
            >
              {occ}
            </button>
          ))}
        </div>

        {/* Grid */}
        {refreshing ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-px" style={{ background: "rgba(255,255,255,0.02)" }}>
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse" style={{ background: "#0a0a0a" }} />)}
          </div>
        ) : recommendations.length > 0 ? (
          <>
            <div
              className="grid sm:grid-cols-2 md:grid-cols-3 gap-px"
              style={{ background: colors ? `linear-gradient(135deg, ${colors.primary}20, ${colors.secondary1}12, ${colors.secondary2}16)` : "rgba(255,255,255,0.03)" }}
            >
              {recommendations.map((rec, i) => (
                <div key={rec.id} style={{ background: "#080808" }}>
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
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => vibeProfile && bodyProfile && fetchRecommendations(vibeProfile, bodyProfile, occasion)}
                disabled={refreshing}
                className="t-label px-8 py-3 transition-all"
                style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.35)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = colors?.primary || "rgba(255,255,255,0.3)"; (e.currentTarget as HTMLElement).style.color = colors?.primary || "rgba(255,255,255,0.7)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.35)"; }}
              >
                Refresh →
              </button>
            </div>
          </>
        ) : (
          <div className="py-20 text-center" style={{ border: "1px solid rgba(255,255,255,0.05)" }}>
            <p className="t-body text-white/30 mb-5">No recommendations yet.</p>
            <button onClick={() => vibeProfile && bodyProfile && fetchRecommendations(vibeProfile, bodyProfile, occasion)} className="t-label px-6 py-3 text-white/45 transition-all" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
              Generate
            </button>
          </div>
        )}
      </div>
      </div>
    </main>
  );
}
