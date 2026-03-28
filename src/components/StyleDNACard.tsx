"use client";

import { Download, Share2 } from "lucide-react";
import type { StyleDNA } from "@/types";
import { generateStyleDNACardData } from "@/agents/visualGenerator";

interface StyleDNACardProps {
  styleDNA: StyleDNA;
}

export default function StyleDNACard({ styleDNA }: StyleDNACardProps) {
  const card = generateStyleDNACardData(styleDNA);
  const vibe = styleDNA.vibeProfile;

  return (
    <div className="relative w-full max-w-lg mx-auto">
      {/* Card */}
      <div
        id="style-dna-card"
        className="relative overflow-hidden border border-[#C9A84C]/30 bg-black"
        style={{ aspectRatio: "3/4" }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "repeating-linear-gradient(0deg, #C9A84C 0px, #C9A84C 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, #C9A84C 0px, #C9A84C 1px, transparent 1px, transparent 40px)"
          }}
        />

        {/* Top bar */}
        <div className="relative flex items-center justify-between px-6 pt-6">
          <div>
            <p className="text-[9px] tracking-[0.3em] uppercase text-[#C9A84C]/60">FitVision</p>
          </div>
          <div className="flex items-center gap-1">
            {card.palette.map((color, i) => (
              <div
                key={i}
                className="w-4 h-4 border border-black/20"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="relative px-6 mt-8">
          {/* Headline */}
          <h2
            className="text-white leading-tight mb-2"
            style={{ fontFamily: "var(--font-playfair, serif)", fontSize: "clamp(1.4rem, 4vw, 2rem)", fontWeight: 400 }}
          >
            {card.title}
          </h2>

          {/* Vibe words */}
          <div className="flex flex-wrap gap-1 mb-6">
            {card.archetypes.map((a) => (
              <span key={a} className="text-[10px] tracking-widest uppercase text-[#C9A84C]/70 border border-[#C9A84C]/20 px-2 py-0.5">
                {a}
              </span>
            ))}
          </div>

          <div className="h-[1px] bg-gradient-to-r from-[#C9A84C]/30 via-[#C9A84C]/10 to-transparent mb-6" />

          {/* Vibe words row */}
          <div className="flex gap-4 mb-6">
            {vibe.vibeWords.map((word, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-white/20">{String(i+1).padStart(2,"0")}</span>
                <span className="text-sm text-white/80 capitalize">{word}</span>
              </div>
            ))}
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-3 gap-0 border border-white/[0.06]">
            {card.stats.map((stat, i) => (
              <div
                key={i}
                className="px-3 py-3 border-r border-b border-white/[0.06] last:border-r-0"
              >
                <p className="text-[9px] tracking-widest uppercase text-white/30 mb-1">{stat.label}</p>
                <p className="text-xs font-mono text-[#C9A84C]">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Summary */}
          <p className="mt-6 text-xs text-white/40 leading-relaxed">
            {styleDNA.summary}
          </p>
        </div>

        {/* Bottom */}
        <div className="absolute bottom-0 left-0 right-0 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              {vibe.colorPalette.primary.slice(0, 3).map((c, i) => (
                <div
                  key={i}
                  className="w-3 h-8 opacity-60"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <p className="text-[8px] tracking-widest uppercase text-white/20">
              fitvision.app
            </p>
          </div>
        </div>

        {/* Gold corner accent */}
        <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden">
          <div className="absolute top-0 right-0 w-0 h-0"
            style={{
              borderLeft: "48px solid transparent",
              borderTop: "48px solid rgba(201, 168, 76, 0.2)",
            }}
          />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mt-4">
        <button
          onClick={() => {
            const text = `My FitVision Style DNA:\n\n${card.title}\nVibe: ${vibe.vibeWords.join(" · ")}\n${styleDNA.summary}`;
            if (navigator.share) {
              navigator.share({ title: "My Style DNA", text });
            } else {
              navigator.clipboard.writeText(text);
            }
          }}
          className="flex-1 flex items-center justify-center gap-2 py-3 border border-white/10 text-white/50 text-xs tracking-widest uppercase hover:border-[#C9A84C]/30 hover:text-[#C9A84C]/70 transition-colors"
        >
          <Share2 size={12} />
          Share
        </button>
        <button
          onClick={() => window.print()}
          className="flex-1 flex items-center justify-center gap-2 py-3 border border-white/10 text-white/50 text-xs tracking-widest uppercase hover:border-[#C9A84C]/30 hover:text-[#C9A84C]/70 transition-colors"
        >
          <Download size={12} />
          Save
        </button>
      </div>
    </div>
  );
}
