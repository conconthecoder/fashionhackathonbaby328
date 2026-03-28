"use client";

import Link from "next/link";
import { useState } from "react";

// Fashion editorial — appears on aesthetic hover
const CLOTHES_IMAGE = "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=80";

export default function Home() {
  const [mode, setMode] = useState<"none" | "color" | "geo">("none");

  return (
    <main className="min-h-screen bg-black flex flex-col overflow-hidden">

      {/* Background — only exists when hovering aesthetic */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={CLOTHES_IMAGE}
          alt=""
          className="w-full h-full object-cover"
          style={{
            objectPosition: "center 20%",
            opacity: mode === "color" ? 1 : 0,
            filter: "contrast(1.05) brightness(0.5) saturate(1.15)",
            transition: "opacity 0.7s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />

        {/* Anatomy overlay — draws on pure black */}
        <svg
          className="absolute inset-0 w-full h-full"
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
                stroke: rgba(255,255,255,0.5);
                stroke-width: 0.13;
                fill: none;
                stroke-dasharray: 120;
                stroke-dashoffset: ${mode === "geo" ? "0" : "120"};
                transition: stroke-dashoffset 1.3s cubic-bezier(0.4,0,0.2,1);
              }
              .ad {
                stroke: rgba(255,255,255,0.15);
                stroke-width: 0.07;
                fill: none;
                stroke-dasharray: 0.5 1.1;
              }
              .apt { fill: rgba(255,255,255,0.65); }
              .atx {
                fill: rgba(255,255,255,0.3);
                font-size: 1.4px;
                font-family: 'DM Mono', monospace;
                letter-spacing: 0.3px;
                text-transform: uppercase;
              }
            `}</style>
          </defs>

          {/* Center axis */}
          <line className="ad" x1="50" y1="10" x2="50" y2="90" />

          {/* Collar */}
          <circle className="apt" cx="50" cy="22" r="0.38" />
          <line className="ad" x1="50" y1="22" x2="57" y2="19" />
          <text className="atx" x="57.5" y="19.6">Collar</text>

          {/* Shoulder */}
          <line className="al" x1="34" y1="29" x2="66" y2="29" />
          <circle className="apt" cx="34" cy="29" r="0.3" />
          <circle className="apt" cx="66" cy="29" r="0.3" />
          <text className="atx" x="67" y="29.6">Shoulder</text>

          {/* Torso */}
          <line className="al" x1="34" y1="29" x2="38" y2="49" />
          <line className="al" x1="66" y1="29" x2="62" y2="49" />

          {/* Chest */}
          <line className="al" x1="35.5" y1="36" x2="64.5" y2="36" />
          <circle className="apt" cx="35.5" cy="36" r="0.22" />
          <circle className="apt" cx="64.5" cy="36" r="0.22" />
          <text className="atx" x="65.2" y="36.6">Chest</text>

          {/* Waist */}
          <line className="al" x1="38" y1="49" x2="62" y2="49" />
          <circle className="apt" cx="38" cy="49" r="0.28" />
          <circle className="apt" cx="62" cy="49" r="0.28" />
          <text className="atx" x="62.8" y="49.6">Waist</text>

          {/* Hip */}
          <line className="al" x1="35" y1="57" x2="65" y2="57" />
          <circle className="apt" cx="35" cy="57" r="0.28" />
          <circle className="apt" cx="65" cy="57" r="0.28" />
          <text className="atx" x="65.8" y="57.6">Hip</text>

          {/* Inseam bracket */}
          <line className="al" x1="45" y1="58" x2="45" y2="80" />
          <line className="ad" x1="43" y1="58" x2="47" y2="58" />
          <line className="ad" x1="43" y1="80" x2="47" y2="80" />
          <text className="atx" x="33" y="70">Inseam</text>

          {/* Height bracket */}
          <line className="al" x1="77" y1="18" x2="77" y2="83" />
          <line className="ad" x1="75" y1="18" x2="79" y2="18" />
          <line className="ad" x1="75" y1="83" x2="79" y2="83" />
          <text className="atx" x="78.5" y="51.5">Height</text>
        </svg>

        {/* Vignette — only on color mode */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(105deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.38) 55%, rgba(0,0,0,0.08) 100%)",
            opacity: mode === "color" ? 1 : 0,
            transition: "opacity 0.7s ease",
          }}
        />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-10 py-8">
        <div className="flex items-center gap-3">
          <div className="w-[17px] h-[17px] relative shrink-0">
            <div className="absolute inset-0 border border-white/40" />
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

      {/* Content */}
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
            onMouseLeave={() => setMode("none")}
          >
            <span style={{
              borderBottom: mode === "color" ? "2px solid rgba(255,255,255,0.4)" : "2px solid transparent",
              paddingBottom: "3px",
              transition: "border-color 0.4s",
            }}>
              aesthetic.
            </span>
          </span>

          <span
            className="block cursor-default"
            style={{
              fontStyle: "italic",
              color: mode === "geo" ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.18)",
              transition: "color 0.4s",
            }}
            onMouseEnter={() => setMode("geo")}
            onMouseLeave={() => setMode("none")}
          >
            <span style={{
              borderBottom: mode === "geo" ? "2px solid rgba(255,255,255,0.28)" : "2px solid transparent",
              paddingBottom: "3px",
              transition: "border-color 0.4s",
            }}>
              anatomy.
            </span>
          </span>
        </h1>

        <p
          className="text-white/25 mb-10"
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
