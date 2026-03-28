"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import MoodboardUpload from "@/components/MoodboardUpload";
import VibeSelector from "@/components/VibeSelector";
import BodyMeasurementsForm from "@/components/BodyMeasurementsForm";
import Button from "@/components/ui/Button";
import { fileToBase64 } from "@/lib/utils";
import type { Measurements, VibeProfile, BodyProfile } from "@/types";

const STEPS = [
  { id: 1, label: "Vibe" },
  { id: 2, label: "Body" },
  { id: 3, label: "DNA" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMeasurements, setShowMeasurements] = useState(false);

  // Vibe state
  const [moodboardFile, setMoodboardFile] = useState<File | null>(null);
  const [vibeWords, setVibeWords] = useState<string[]>([]);

  // Body state
  const [measurements, setMeasurements] = useState<Partial<Measurements>>({});

  const canProceedStep1 = vibeWords.length >= 1;

  const handleStep1Submit = () => {
    if (!canProceedStep1) return;
    setStep(2);
    window.scrollTo(0, 0);
  };

  const handleGenerate = async (skipMeasurements = false) => {
    setLoading(true);
    setError(null);
    setStep(3);
    window.scrollTo(0, 0);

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
        body: JSON.stringify({
          vibeWords: vibeWords as [string, string, string],
          moodboardBase64,
          moodboardMimeType,
        }),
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

      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
      setStep(2);
    }
  };

  return (
    <main className="min-h-screen bg-black">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/[0.04]">
        <Link href="/" className="text-xs tracking-[0.2em] uppercase text-white/40 hover:text-white/70 transition-colors">
          FitVision
        </Link>

        {/* Step indicators */}
        <div className="flex items-center gap-6">
          {STEPS.map((s) => (
            <div key={s.id} className="flex items-center gap-2">
              <span className={`text-[10px] font-mono transition-colors ${
                step === s.id ? "text-white" : step > s.id ? "text-white/25" : "text-white/15"
              }`}>
                0{s.id}
              </span>
              <span className={`text-[10px] tracking-widest uppercase hidden md:inline transition-colors ${
                step === s.id ? "text-white/60" : "text-white/15"
              }`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-8 py-16">

        {/* Step 1: Vibe */}
        {step === 1 && (
          <div className="animate-fade-up">
            <p className="text-[11px] tracking-[0.3em] uppercase text-white/25 mb-4">Step 01 / 02</p>
            <h1
              className="text-white mb-3"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "clamp(2rem, 4vw, 2.8rem)",
                fontWeight: 400,
              }}
            >
              Define Your Aesthetic
            </h1>
            <p className="text-white/30 font-light text-sm mb-12">
              Upload a moodboard and pick words that define your style.
            </p>

            <div className="space-y-10">
              <div>
                <p className="text-[11px] tracking-widest uppercase text-white/30 mb-3">
                  Moodboard <span className="text-white/15 normal-case tracking-normal ml-1">— optional</span>
                </p>
                <MoodboardUpload
                  onFileSelected={setMoodboardFile}
                  onFileClear={() => setMoodboardFile(null)}
                  selectedFile={moodboardFile}
                />
              </div>

              <div>
                <p className="text-[11px] tracking-widest uppercase text-white/30 mb-3">
                  Vibe Words <span className="text-white/15 normal-case tracking-normal ml-1">— pick up to 3</span>
                </p>
                <VibeSelector
                  value={vibeWords}
                  onChange={setVibeWords}
                  maxWords={3}
                />
              </div>
            </div>

            <div className="mt-12 flex items-center justify-between">
              <Link href="/" className="text-xs tracking-widest uppercase text-white/25 hover:text-white/50 transition-colors">
                ← Back
              </Link>
              <Button
                variant="primary"
                onClick={handleStep1Submit}
                disabled={!canProceedStep1}
              >
                Continue →
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Body */}
        {step === 2 && (
          <div className="animate-fade-up">
            <p className="text-[11px] tracking-[0.3em] uppercase text-white/25 mb-4">Step 02 / 02</p>
            <h1
              className="text-white mb-3"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "clamp(2rem, 4vw, 2.8rem)",
                fontWeight: 400,
              }}
            >
              Body Science
            </h1>
            <p className="text-white/30 font-light text-sm mb-12">
              Add measurements for fit-specific recommendations — or skip for vibe-only.
            </p>

            {error && (
              <div className="mb-8 px-4 py-3 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            {!showMeasurements ? (
              <div className="border border-white/[0.06] p-8 flex flex-col items-start gap-4">
                <p className="text-sm text-white/40 font-light leading-relaxed">
                  Adding measurements unlocks body science — torso-to-leg ratios, brand size mapping,
                  color theory from your natural features.
                </p>
                <button
                  onClick={() => setShowMeasurements(true)}
                  className="px-6 py-3 border border-white/20 text-white text-xs tracking-widest uppercase hover:bg-white hover:text-black transition-all"
                >
                  Add Measurements (Science)
                </button>
              </div>
            ) : (
              <BodyMeasurementsForm
                value={measurements}
                onChange={setMeasurements}
              />
            )}

            <div className="mt-12 flex items-center justify-between">
              <button
                onClick={() => setStep(1)}
                className="text-xs tracking-widest uppercase text-white/25 hover:text-white/50 transition-colors"
              >
                ← Back
              </button>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => handleGenerate(true)}
                  className="text-xs tracking-widest uppercase text-white/25 hover:text-white/50 transition-colors"
                >
                  Skip
                </button>
                <Button
                  variant="primary"
                  onClick={() => handleGenerate(false)}
                  loading={loading}
                >
                  Generate Style DNA →
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Loading */}
        {step === 3 && (
          <div className="animate-fade-in text-center py-24">
            <div className="inline-flex items-center justify-center w-12 h-12 border border-white/10 mb-10">
              <div className="w-5 h-5 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
            </div>
            <h2
              className="text-white mb-4"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "2rem",
                fontWeight: 400,
              }}
            >
              Analyzing your style...
            </h2>
            <p className="text-white/30 text-sm font-light max-w-sm mx-auto">
              Processing your vibe, running body science, generating your Style DNA.
            </p>

            <div className="mt-12 flex flex-col gap-3 max-w-xs mx-auto text-left">
              {[
                "Analyzing aesthetic signals",
                "Running body science engine",
                "Mapping brand sizing",
                "Generating Style DNA",
              ].map((label, i) => (
                <div key={label} className="flex items-center gap-3" style={{ animationDelay: `${i * 500}ms` }}>
                  <div className="w-1 h-1 bg-white/40 rounded-full animate-pulse" />
                  <span className="text-xs text-white/30">{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
