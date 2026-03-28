"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import MoodboardUpload from "@/components/MoodboardUpload";
import VibeSelector from "@/components/VibeSelector";
import BodyMeasurementsForm from "@/components/BodyMeasurementsForm";
import { fileToBase64 } from "@/lib/utils";
import type { Measurements, VibeProfile, BodyProfile } from "@/types";

// Alternating loader sequences
const GEOMETRIC_LINES = [
  "Calculating style potential",
  "Cross-referencing 847 brands",
  "Mapping your proportions",
  "Indexing silhouette data",
  "Running color theory engine",
];

const FLUID_LINES = [
  "Letting the aesthetic breathe",
  "Finding your frequency",
  "Translating texture into language",
  "Reading between the lines",
  "Tuning the signal",
];

function GeometricLoader({ lines }: { lines: string[] }) {
  const [lineIdx, setLineIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setLineIdx(i => (i + 1) % lines.length);
        setVisible(true);
      }, 400);
    }, 2200);
    return () => clearInterval(interval);
  }, [lines.length]);

  return (
    <div className="text-center py-24">
      {/* Geometric animation */}
      <div className="relative w-20 h-20 mx-auto mb-10">
        <div className="absolute inset-0 border border-white/20 rotate-45 animate-spin" style={{ animationDuration: "3s" }} />
        <div className="absolute inset-2 border border-white/10 rotate-45 animate-spin" style={{ animationDuration: "2s", animationDirection: "reverse" }} />
        <div className="absolute inset-4 border border-white/[0.07]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-pulse" />
        </div>
      </div>

      <div style={{ transition: "opacity 0.3s", opacity: visible ? 1 : 0 }}>
        <p className="text-xs tracking-[0.25em] uppercase text-white/25 mb-1">
          {lines[lineIdx]}
        </p>
      </div>

      {/* Grid lines decoration */}
      <div className="mt-10 flex justify-center gap-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="w-[2px] bg-white/10 animate-pulse"
            style={{ height: `${Math.random() * 20 + 8}px`, animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

function FluidLoader({ lines }: { lines: string[] }) {
  const [lineIdx, setLineIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setLineIdx(i => (i + 1) % lines.length);
        setVisible(true);
      }, 500);
    }, 2500);
    return () => clearInterval(interval);
  }, [lines.length]);

  return (
    <div className="text-center py-24">
      {/* Fluid blob */}
      <div className="relative w-24 h-24 mx-auto mb-10">
        <div
          className="absolute inset-0 rounded-full bg-white/[0.04] animate-pulse"
          style={{ animationDuration: "2s", borderRadius: "60% 40% 70% 30% / 50% 60% 40% 50%" }}
        />
        <div
          className="absolute inset-3 rounded-full bg-white/[0.03] animate-pulse"
          style={{ animationDuration: "3s", animationDelay: "0.5s", borderRadius: "40% 60% 30% 70% / 60% 40% 60% 40%" }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-white/20 animate-ping" style={{ animationDuration: "2s" }} />
        </div>
      </div>

      <div style={{ transition: "opacity 0.4s", opacity: visible ? 1 : 0 }}>
        <p
          className="text-white/30 mb-1"
          style={{ fontFamily: "var(--font-playfair, serif)", fontSize: "1rem", fontStyle: "italic", fontWeight: 400 }}
        >
          {lines[lineIdx]}
        </p>
      </div>

      {/* Soft wave */}
      <div className="mt-10 flex justify-center items-end gap-0.5">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="w-1 rounded-full bg-white/10 animate-pulse"
            style={{
              height: `${Math.sin(i * 0.8) * 10 + 14}px`,
              animationDelay: `${i * 80}ms`,
              animationDuration: "1.5s",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loaderType, setLoaderType] = useState<"geometric" | "fluid">("geometric");
  const [error, setError] = useState<string | null>(null);
  const [showMeasurements, setShowMeasurements] = useState(false);

  const [moodboardFile, setMoodboardFile] = useState<File | null>(null);
  const [vibeWords, setVibeWords] = useState<string[]>([]);
  const [measurements, setMeasurements] = useState<Partial<Measurements>>({});

  const handleStep1Submit = () => {
    if (vibeWords.length < 1) return;
    setStep(2);
    window.scrollTo(0, 0);
  };

  const handleGenerate = async (skipMeasurements = false) => {
    setLoading(true);
    setError(null);
    // Alternate loader type each run
    setLoaderType(prev => prev === "geometric" ? "fluid" : "geometric");
    setStep(3);
    window.scrollTo(0, 0);

    sessionStorage.removeItem("styleDNA");

    try {
      let moodboardBase64: string | undefined;
      let moodboardMimeType: string | undefined;

      if (moodboardFile) {
        moodboardBase64 = await fileToBase64(moodboardFile);
        moodboardMimeType = moodboardFile.type;
      }

      const vibeRes = await fetch("/api/analyze-vibe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vibeWords, moodboardBase64, moodboardMimeType }),
      });
      if (!vibeRes.ok) throw new Error("Vibe analysis failed");
      const vibeProfile: VibeProfile = await vibeRes.json();

      const bodyRes = await fetch("/api/analyze-body", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ measurements: skipMeasurements ? {} : measurements }),
      });
      if (!bodyRes.ok) throw new Error("Body analysis failed");
      const bodyProfile: BodyProfile = await bodyRes.json();

      sessionStorage.setItem("vibeProfile", JSON.stringify(vibeProfile));
      sessionStorage.setItem("bodyProfile", JSON.stringify(bodyProfile));

      // Go straight to recommendations
      router.push("/recommendations");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
      setStep(2);
    }
  };

  // Silver/chrome step accent
  const silverGradient = "linear-gradient(135deg, #C0C0C0, #E8E8E8, #888888)";
  const silverSolid = "#A8A8A8";

  return (
    <main className="min-h-screen bg-[#050505]">
      {/* Silver top bar */}
      <div className="h-[1px] w-full" style={{ background: silverGradient }} />

      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/[0.04]">
        <Link href="/" className="text-xs tracking-[0.2em] uppercase text-white/25 hover:text-white/60 transition-colors">
          FitVision
        </Link>

        <div className="flex items-center gap-6">
          {[
            { n: 1, label: "Vibe" },
            { n: 2, label: "Body" },
            { n: 3, label: "DNA" },
          ].map(({ n, label }) => (
            <div key={n} className="flex items-center gap-2">
              <div
                className="w-5 h-5 flex items-center justify-center text-[9px] font-semibold transition-all"
                style={step >= n
                  ? { background: silverGradient, color: "#000", borderRadius: "2px" }
                  : { border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.15)", borderRadius: "2px" }
                }
              >
                {n}
              </div>
              <span className={`text-[10px] tracking-widest uppercase hidden md:inline transition-colors ${step === n ? "text-white/50" : "text-white/12"}`}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </nav>

      <div className="max-w-xl mx-auto px-8 py-14">

        {/* Step 1: Vibe */}
        {step === 1 && (
          <div className="animate-fade-up">
            <div className="mb-10">
              <p
                className="text-xs font-semibold tracking-[0.25em] uppercase mb-5"
                style={{ backgroundImage: silverGradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
              >
                01 — Vibe
              </p>
              <h1
                className="text-white mb-3"
                style={{ fontFamily: "var(--font-playfair, serif)", fontSize: "clamp(2.2rem, 5vw, 3rem)", fontWeight: 400, letterSpacing: "-0.01em" }}
              >
                What's your aesthetic?
              </h1>
              <p className="text-white/35 text-sm">Pick words. Drop an image. We read the vibe.</p>
            </div>

            <div className="space-y-8">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] tracking-widest uppercase text-white/35">Moodboard</p>
                  <p className="text-[10px] text-white/18">optional</p>
                </div>
                <MoodboardUpload onFileSelected={setMoodboardFile} onFileClear={() => setMoodboardFile(null)} selectedFile={moodboardFile} />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] tracking-widest uppercase text-white/35">Vibe Words</p>
                  <p className="text-[10px] text-white/18">up to 3</p>
                </div>
                <VibeSelector value={vibeWords} onChange={setVibeWords} maxWords={3} />
              </div>
            </div>

            <div className="mt-10 flex items-center justify-between">
              <Link href="/" className="text-xs tracking-widest uppercase text-white/18 hover:text-white/45 transition-colors">← Back</Link>
              <button
                onClick={handleStep1Submit}
                disabled={vibeWords.length < 1}
                className="px-8 py-3 text-xs font-semibold tracking-widest uppercase text-black transition-all disabled:opacity-25 disabled:cursor-not-allowed"
                style={{ background: silverGradient }}
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Body */}
        {step === 2 && (
          <div className="animate-fade-up">
            <div className="mb-10">
              <p
                className="text-xs font-semibold tracking-[0.25em] uppercase mb-5"
                style={{ backgroundImage: silverGradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
              >
                02 — Body
              </p>
              <h1
                className="text-white mb-3"
                style={{ fontFamily: "var(--font-playfair, serif)", fontSize: "clamp(2.2rem, 5vw, 3rem)", fontWeight: 400, letterSpacing: "-0.01em" }}
              >
                How do you fit?
              </h1>
              <p className="text-white/35 text-sm">Measurements unlock fit science. Skip for vibe-only.</p>
            </div>

            {error && (
              <div className="mb-6 px-4 py-3 border border-red-500/20 text-red-400 text-xs">{error}</div>
            )}

            {!showMeasurements ? (
              <div className="border border-white/[0.07] p-8 space-y-5" style={{ background: "rgba(168,168,168,0.02)" }}>
                <div className="space-y-2">
                  {["Torso-to-leg ratio", "Cross-brand sizing", "Color theory from your features"].map(item => (
                    <div key={item} className="flex items-center gap-2.5">
                      <div className="w-1 h-1 rounded-full" style={{ background: silverSolid }} />
                      <p className="text-white/35 text-xs">{item}</p>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setShowMeasurements(true)}
                  className="px-6 py-2.5 text-xs font-semibold tracking-widest uppercase text-black transition-all"
                  style={{ background: silverGradient }}
                >
                  Add Measurements
                </button>
              </div>
            ) : (
              <BodyMeasurementsForm value={measurements} onChange={setMeasurements} />
            )}

            <div className="mt-10 flex items-center justify-between">
              <button onClick={() => setStep(1)} className="text-xs tracking-widest uppercase text-white/18 hover:text-white/45 transition-colors">
                ← Back
              </button>
              <div className="flex items-center gap-5">
                <button
                  onClick={() => handleGenerate(true)}
                  className="text-xs tracking-widest uppercase text-white/22 hover:text-white/55 transition-colors"
                >
                  Skip
                </button>
                <button
                  onClick={() => handleGenerate(false)}
                  disabled={loading}
                  className="px-8 py-3 text-xs font-semibold tracking-widest uppercase text-black disabled:opacity-30 transition-all"
                  style={{ background: silverGradient }}
                >
                  Generate Style DNA →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Loading — alternates between geometric and fluid */}
        {step === 3 && (
          loaderType === "geometric"
            ? <GeometricLoader lines={GEOMETRIC_LINES} />
            : <FluidLoader lines={FLUID_LINES} />
        )}
      </div>
    </main>
  );
}
