"use client";

import { ExternalLink, Heart } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Recommendation } from "@/types";
import { useState } from "react";

interface RecommendationCardProps {
  recommendation: Recommendation;
  index: number;
}

export default function RecommendationCard({
  recommendation: rec,
  index,
}: RecommendationCardProps) {
  const [saved, setSaved] = useState(false);
  const { product, vibeReason, bodyReason, recommendedSize, confidenceScore } = rec;

  const confidence = Math.round(confidenceScore * 100);

  return (
    <div
      className="group relative bg-[#0a0a0a] border border-white/[0.06] hover:border-[#C9A84C]/20 transition-all duration-300"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Image placeholder */}
      <div className="relative aspect-[3/4] bg-[#111111] overflow-hidden">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <p className="text-[10px] tracking-widest uppercase text-white/10 mb-2">{product.category}</p>
              <p className="text-2xl font-light text-white/5">{product.brand[0]}</p>
            </div>
          </div>
        )}

        {/* Confidence badge */}
        <div className="absolute top-3 left-3">
          <div className="flex items-center gap-1.5 px-2 py-1 bg-black/80 border border-[#C9A84C]/20">
            <div
              className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]"
              style={{ opacity: confidenceScore }}
            />
            <span className="text-[9px] tracking-widest font-mono text-[#C9A84C]">
              {confidence}% match
            </span>
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={() => setSaved(!saved)}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-black/60 hover:bg-black/80 transition-colors"
        >
          <Heart
            size={14}
            className={saved ? "fill-[#C9A84C] text-[#C9A84C]" : "text-white/40"}
          />
        </button>

        {/* Available indicator */}
        {!product.availableInYourSize && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/70 py-2 text-center">
            <p className="text-[9px] tracking-widest uppercase text-white/40">
              May not be in your size
            </p>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="text-[10px] tracking-widest uppercase text-white/30 mb-1">
              {product.brand}
            </p>
            <h3 className="text-sm text-white/80 leading-snug">{product.name}</h3>
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm font-mono text-white/80">
              {formatPrice(product.price, product.currency)}
            </p>
            <p className="text-[10px] text-[#C9A84C]/60 font-mono mt-0.5">
              {recommendedSize}
            </p>
          </div>
        </div>

        {/* Reasoning */}
        <div className="space-y-2 mb-4">
          <div className="flex gap-2">
            <span className="text-[9px] tracking-widest uppercase text-[#C9A84C]/50 shrink-0 pt-0.5">
              Vibe
            </span>
            <p className="text-[11px] text-white/40 leading-relaxed">{vibeReason}</p>
          </div>
          <div className="flex gap-2">
            <span className="text-[9px] tracking-widest uppercase text-[#C9A84C]/50 shrink-0 pt-0.5">
              Fit
            </span>
            <p className="text-[11px] text-white/40 leading-relaxed">{bodyReason}</p>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-4">
          {rec.tags.map((tag) => (
            <span
              key={tag}
              className="text-[9px] px-2 py-0.5 border border-white/[0.06] text-white/30 tracking-wide"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* CTA */}
        <a
          href={product.productUrl || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 py-2.5 border border-white/10 text-white/50 text-xs tracking-widest uppercase hover:border-[#C9A84C]/40 hover:text-[#C9A84C]/70 transition-all duration-200 w-full"
        >
          Shop Now
          <ExternalLink size={10} />
        </a>
      </div>
    </div>
  );
}
