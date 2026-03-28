"use client";

import Link from "next/link";
import { useState } from "react";

// High fashion male model — swap this URL with your own from unsplash.com
const FASHION_IMAGE = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=85";

export default function Home() {
  const [mode, setMode] = useState<"bw" | "color" | "geo">("bw");

  const imageFilter = {
    bw:    "grayscale(100%) contrast(1.08) brightness(0.44)",
    color: "grayscale(0%)   contrast(1.05) brightness(0.54) saturate(1.2)",
    geo:   "grayscale(100%) contrast(1.12) brightness(0.5)",
  }[mode];

  return (
    <main className="min-h-screen bg-black flex flex-col overflow-hidden">

      {/* Background */}
      <div className="fixed inset-0 z-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={FASHION_IMAGE}
          alt=""
          className="w-full h-full object-cover"
          style={{
            objectPosition: "center 10%",
            filter: imageFilter,
            transition: "filter 0.85s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />

        {/* Anatomy overlay */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          style={{
            opacity: mode === "geo" ? 1 : 0,
            transition: "opacity 0.5s ease",
          }}
        >
          <defs>
            <style>{`
              .al {
                stroke: rgba(255,255,255,0.6);
                stroke-width: 0.13;
                fill: none;
                stroke-dasharray: 120;
                stroke-dashoffset: ${mode === "geo" ? "0" : "120"};
                transition: stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1);
              }
              .ad {
                stroke: rgba(255,255,255,0.18);
                stroke-width: 0.08;
                fill: none;
                stroke-dasharray: 0.6 1.2;
              }
              .apt { fill: rgba(255,255,255,0.75); }
              .atx {
                fill: rgba(255,255,255,0.38);
                font-size: 1.5px;
                font-family: 'DM Mono', monospace;
                letter-spacing: 0.25px;
                text-transform: uppercase;
              }
            `}</style>
          </defs>

          {/* ── Collar / neck ── */}
          <circle className="apt" cx="50" cy="21" r="0.4" />
          <line className="ad" x1="50" y1="21" x2="58" y2="18.5" />
          <text className="atx" x="58.5" y="19">Collar</text>

          {/* ── Shoulder span ── */}
          <line className="al" x1="36" y1="28.5" x2="64" y2="28.5" />
          <circle className="apt" cx="36" cy="28.5" r="0.32" />
          <circle className="apt" cx="64" cy="28.5" r="0.32" />
          <text className="atx" x="65" y="29.1">Shoulder</text>

          {/* ── Torso silhouette ── */}
          <line className="al" x1="36" y1="28.5" x2="39.5" y2="48" />
          <line className="al" x1="64" y1="28.5" x2="60.5" y2="48" />

          {/* ── Waist ── */}
          <line className="al" x1="39.5" y1="48" x2="60.5" y2="48" />
          <circle className="apt" cx="39.5" cy="48" r="0.28" />
          <circle className="apt" cx="60.5" cy="48" r="0.28" />
          <text className="atx" x="61.2" y="48.6">Waist</text>

          {/* ── Hip ── */}
          <line className="al" x1="36.5" y1="56" x2="63.5" y2="56" />
          <circle className="apt" cx="36.5" cy="56" r="0.28" />
          <circle className="apt" cx="63.5" cy="56" r="0.28" />
          <text className="atx" x="64.2" y="56.6">Hip</text>

          {/* ── Inseam bracket ── */}
          <line className="al" x1="46" y1="57" x2="46" y2="79" />
          <line className="ad" x1="44" y1="79" x2="48" y2="79" />
          <line className="ad" x1="44" y1="57" x2="48" y2="57" />
          <text className="atx" x="34" y="69">Inseam</text>

          {/* ── Height bracket ── */}
          <line className="al" x1="76" y1="19" x2="76" y2="82" />
          <line className="ad" x1="74" y1="19" x2="78" y2="19" />
          <line className="ad" x1="74" y1="82" x2="78" y2="82" />
          <text className="atx" x="77.5" y="51.5">Height</text>

          {/* ── Center axis ── */}
          <line className="ad" x1="50" y1="14" x2="50" y2="86" />
        </svg>

        {/* Vignette — left-heavy so text reads */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(100deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.05) 100%)",
          }}
        />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-10 py-8">
        <div className="flex items-center gap-3">
          <div className="w-[17px] h-[17px] relative shrink-0">
            <div className="absolute inset-0 border border-white/45" />
            <div className="absolute inset-[3px] bg-white" style={{ clipPath: "polygon(0 0, 100% 0, 55% 100%, 0 100%)" }} />
          </div>
          <span className="text-white text-[11px] tracking-[0.28em] uppercase" style={{ fontFamily: "var(--font-sans)" }}>
            FitVision
          </span>
        </div>
        <Link
          href="/onboarding"
          className="text-[10px] tracking-[0.25em] uppercase text-white/35 hover:text-white transition-colors"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          Enter →
        </Link>
      </nav>

      {/* Main */}
      <section className="relative z-10 flex-1 flex flex-col justify-end px-10 pb-16">
        <h1
          className="leading-[0.9] mb-8 select-none"
          style={{
            fontFamily: "var(--font-playfair)",
            fontSize: "clamp(5.5rem, 13vw, 11rem)",
            fontWeight: 400,
            letterSpacing: "-0.03em",
          }}
        >
          <span
            className="block cursor-default text-white"
            onMouseEnter={() => setMode("color")}
            onMouseLeave={() => setMode("bw")}
          >
            <span style={{
              borderBottom: mode === "color" ? "2px solid rgba(255,255,255,0.4)" : "2px solid transparent",
              paddingBottom: "2px",
              transition: "border-color 0.45s",
            }}>
              aesthetic.
            </span>
          </span>

          <span
            className="block cursor-default"
            style={{
              fontStyle: "italic",
              color: mode === "geo" ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.18)",
              transition: "color 0.45s",
            }}
            onMouseEnter={() => setMode("geo")}
            onMouseLeave={() => setMode("bw")}
          >
            <span style={{
              borderBottom: mode === "geo" ? "2px solid rgba(255,255,255,0.28)" : "2px solid transparent",
              paddingBottom: "2px",
              transition: "border-color 0.45s",
            }}>
              anatomy.
            </span>
          </span>
        </h1>

        <p
          className="text-white/28 mb-10"
          style={{ fontFamily: "var(--font-sans)", fontSize: "12px", fontWeight: 300, letterSpacing: "0.03em" }}
        >
          Style built on taste and geometry.
        </p>

        <Link
          href="/onboarding"
          className="self-start bg-white text-black text-[10px] font-semibold tracking-[0.22em] uppercase px-10 py-4 transition-opacity hover:opacity-80"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          Build Your Style DNA
        </Link>
      </section>

      <footer className="relative z-10 flex items-center justify-between px-10 py-5 border-t border-white/[0.04]">
        <span className="text-[9px] tracking-[0.25em] uppercase text-white/10" style={{ fontFamily: "var(--font-sans)" }}>
          Fashion Hackathon 2026
        </span>
        <span className="text-[9px] tracking-[0.2em] uppercase text-white/10" style={{ fontFamily: "var(--font-mono)" }}>
          AI — Fit — Style
        </span>
      </footer>
    </main>
  );
}
