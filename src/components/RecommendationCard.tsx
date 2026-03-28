"use client";

import { ExternalLink, Heart } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Recommendation } from "@/types";
import { useState } from "react";

interface RecommendationCardProps {
  recommendation: Recommendation;
  index: number;
  accentColor?: string;
  generatedImageUrl?: string;
  imageLoading?: boolean;
}

export default function RecommendationCard({ recommendation: rec, index, accentColor, generatedImageUrl, imageLoading }: RecommendationCardProps) {
  const [saved, setSaved] = useState(false);
  const { product, vibeReason, bodyReason, recommendedSize, confidenceScore } = rec;
  const accent = accentColor || "#888";
  const imageUrl = generatedImageUrl || product.imageUrl;

  return (
    <div className="group relative" style={{ animationDelay: `${index * 80}ms` }}>
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden" style={{ backgroundColor: `${accent}0a` }}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
          />
        ) : imageLoading ? (
          // Generating — shimmer placeholder
          <div className="w-full h-full flex flex-col items-center justify-center gap-3" style={{ background: `linear-gradient(135deg, ${accent}05, ${accent}0a)` }}>
            <div className="w-6 h-6 border border-t-transparent rounded-full animate-spin" style={{ borderColor: `${accent}30`, borderTopColor: "transparent" }} />
            <p className="text-[9px] tracking-widest uppercase" style={{ color: `${accent}30` }}>generating</p>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <p className="text-[10px] tracking-widest uppercase" style={{ color: `${accent}40` }}>
              {product.category}
            </p>
            <p className="text-4xl font-light" style={{ color: `${accent}15` }}>
              {product.brand[0]}
            </p>
          </div>
        )}

        {/* Match score */}
        <div className="absolute top-3 left-3">
          <span
            className="text-[9px] tracking-widest font-mono px-2 py-1"
            style={{ color: accent, backgroundColor: `${accent}15`, border: `1px solid ${accent}25` }}
          >
            {Math.round(confidenceScore * 100)}%
          </span>
        </div>

        {/* Save */}
        <button
          onClick={() => setSaved(!saved)}
          className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center bg-black/50 hover:bg-black/70 transition-colors"
        >
          <Heart size={12} style={saved ? { fill: accent, color: accent } : { color: "rgba(255,255,255,0.3)" }} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 border-t" style={{ borderColor: `${accent}12` }}>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="text-[9px] tracking-widest uppercase text-white/25 mb-0.5">{product.brand}</p>
            <h3 className="text-xs text-white/65 leading-snug">{product.name}</h3>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs font-mono text-white/60">{formatPrice(product.price, product.currency)}</p>
            <p className="text-[9px] font-mono mt-0.5" style={{ color: `${accent}80` }}>{recommendedSize}</p>
          </div>
        </div>

        {/* Reasons — one line each */}
        <div className="space-y-1 mb-3">
          <p className="text-[10px] text-white/30 leading-relaxed line-clamp-1">
            <span className="text-[9px] tracking-widest uppercase mr-1.5" style={{ color: `${accent}60` }}>vibe</span>
            {vibeReason}
          </p>
          {bodyReason && bodyReason !== "No measurements provided" && (
            <p className="text-[10px] text-white/30 leading-relaxed line-clamp-1">
              <span className="text-[9px] tracking-widest uppercase mr-1.5" style={{ color: `${accent}60` }}>fit</span>
              {bodyReason}
            </p>
          )}
        </div>

        <a
          href={product.productUrl || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 py-2 text-[10px] tracking-widest uppercase transition-colors border"
          style={{ borderColor: `${accent}20`, color: `${accent}60` }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${accent}50`; (e.currentTarget as HTMLElement).style.color = accent; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = `${accent}20`; (e.currentTarget as HTMLElement).style.color = `${accent}60`; }}
        >
          Shop <ExternalLink size={9} />
        </a>
      </div>
    </div>
  );
}
