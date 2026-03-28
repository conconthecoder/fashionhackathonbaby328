"use client";

import { Download, Share2 } from "lucide-react";
import type { StyleDNA } from "@/types";

function generateStyleDNACardData(styleDNA: StyleDNA) {
  const m = styleDNA.bodyProfile.measurements;
  const v = styleDNA.vibeProfile;
  return {
    title: styleDNA.headline,
    subtitle: v.vibeWords.join(" · "),
    stats: [
      { label: "HT", value: m.height ? `${Math.floor(m.height / 12)}'${m.height % 12}"` : "—" },
      { label: "SUIT", value: m.suitUS || "—" },
      { label: "WAIST", value: m.waist ? `${m.waist}"` : "—" },
      { label: "INSEAM", value: m.inseam ? `${m.inseam}"` : "—" },
      { label: "TYPE", value: styleDNA.bodyProfile.proportions.bodyType },
      { label: "TONE", value: styleDNA.bodyProfile.proportions.colorUndertone },
    ],
    palette: [...v.colorPalette.primary, ...v.colorPalette.accent].slice(0, 5),
    archetypes: v.styleArchetypes,
  };
}

export default function StyleDNACard({ styleDNA }: { styleDNA: StyleDNA }) {
  const card = generateStyleDNACardData(styleDNA);
  const vibe = styleDNA.vibeProfile;

  return (
    <div className="relative w-full max-w-lg mx-auto">
      <div id="style-dna-card" className="relative overflow-hidden border border-white/10 bg-[#080808]" style={{ aspectRatio: "3/4" }}>

        {/* Top bar */}
        <div className="relative flex items-center justify-between px-6 pt-6">
          <p className="text-[9px] tracking-[0.3em] uppercase text-white/25">FitVision</p>
          <div className="flex items-center gap-1">
            {card.palette.map((color, i) => (
              <div key={i} className="w-3.5 h-3.5" style={{ backgroundColor: color }} />
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="relative px-6 mt-8">
          <h2
            className="text-white leading-tight mb-2"
            style={{ fontFamily: "var(--font-playfair, serif)", fontSize: "clamp(1.3rem, 4vw, 1.8rem)", fontWeight: 400 }}
          >
            {card.title}
          </h2>

          <div className="flex flex-wrap gap-1 mb-6">
            {card.archetypes.map((a) => (
              <span key={a} className="text-[10px] tracking-widest uppercase text-white/35 border border-white/10 px-2 py-0.5">
                {a}
              </span>
            ))}
          </div>

          <div className="h-[1px] bg-white/[0.06] mb-6" />

          {/* Vibe words */}
          <div className="flex gap-5 mb-6">
            {vibe.vibeWords.map((word, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-white/15">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-sm text-white/60 capitalize">{word}</span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 border border-white/[0.06]">
            {card.stats.map((stat, i) => (
              <div key={i} className="px-3 py-3 border-r border-b border-white/[0.06] last:border-r-0">
                <p className="text-[9px] tracking-widest uppercase text-white/20 mb-1">{stat.label}</p>
                <p className="text-xs font-mono text-white/55">{stat.value}</p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-white/30 leading-relaxed">{styleDNA.summary}</p>
        </div>

        {/* Bottom */}
        <div className="absolute bottom-0 left-0 right-0 px-6 py-4 flex items-center justify-between">
          <div className="flex gap-1">
            {vibe.colorPalette.primary.slice(0, 3).map((c, i) => (
              <div key={i} className="w-2 h-7 opacity-40" style={{ backgroundColor: c }} />
            ))}
          </div>
          <p className="text-[8px] tracking-widest uppercase text-white/15">fitvision.app</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-3">
        <button
          onClick={() => {
            const text = `${card.title}\n${vibe.vibeWords.join(" · ")}\n${styleDNA.summary}`;
            navigator.share ? navigator.share({ title: "My Style DNA", text }) : navigator.clipboard.writeText(text);
          }}
          className="flex-1 flex items-center justify-center gap-2 py-3 border border-white/10 text-white/35 text-xs tracking-widest uppercase hover:border-white/20 hover:text-white/60 transition-colors"
        >
          <Share2 size={11} /> Share
        </button>
        <button
          onClick={() => window.print()}
          className="flex-1 flex items-center justify-center gap-2 py-3 border border-white/10 text-white/35 text-xs tracking-widest uppercase hover:border-white/20 hover:text-white/60 transition-colors"
        >
          <Download size={11} /> Save
        </button>
      </div>
    </div>
  );
}
