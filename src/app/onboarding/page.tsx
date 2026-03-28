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
  { id: 1, label: "Vibe", title: "Define Your Aesthetic" },
  { id: 2, label: "Body", title: "Enter Your Measurements" },
  { id: 3, label: "DNA", title: "Generating Your Style DNA" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Vibe state
  const [moodboardFile, setMoodboardFile] = useState<File | null>(null);
  const [vibeWords, setVibeWords] = useState<string[]>([]);

  // Body state
  const [measurements, setMeasurements] = useState<Partial<Measurements>>({});

  const canProceedStep1 = vibeWords.length === 3;
  const canProceedStep2 =
    measurements.height &&
    measurements.waist &&
    measurements.inseam &&
    measurements.suitUS &&
    measurements.hairColor &&
    measurements.eyeColor;

  const handleStep1Submit = () => {
    if (!canProceedStep1) return;
    setStep(2);
    window.scrollTo(0, 0);
  };

  const handleStep2Submit = async () => {
    if (!canProceedStep2) return;

    setLoading(true);
    setError(null);
    setStep(3);
    window.scrollTo(0, 0);

    try {
      // Analyze vibe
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

      // Analyze body
      const bodyRes = await fetch("/api/analyze-body", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ measurements }),
      });

      if (!bodyRes.ok) throw new Error("Body analysis failed");
      const bodyProfile: BodyProfile = await bodyRes.json();

      // Store in sessionStorage for the profile page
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
        <Link href="/" className="flex items-center gap-3">
          <div className="w-4 h-4 bg-[#C9A84C]" />
          <span
            className="text-sm tracking-[0.15em] uppercase text-white/60"
            style={{ fontFamily: "var(--font-playfair, serif)" }}
          >
            FitVision
          </span>
        </Link>

        {/* Step progress */}
        <div className="flex items-center gap-0">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div
                className={`flex items-center gap-2 px-4 py-2 text-[10px] tracking-widest uppercase transition-colors ${
                  step === s.id
                    ? "text-[#C9A84C] border-b border-[#C9A84C]"
                    : step > s.id
                    ? "text-white/30"
                    : "text-white/20"
                }`}
              >
                <span className="font-mono">0{s.id}</span>
                <span className="hidden md:inline">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="w-8 h-[1px] bg-white/[0.06]" />
              )}
            </div>
          ))}
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-8 py-16">
        {/* Step 1: Vibe */}
        {step === 1 && (
          <div className="animate-fade-up">
            <div className="mb-12">
              <p className="text-[10px] tracking-[0.3em] uppercase text-[#C9A84C]/70 mb-4">
                Step 01 / 02
              </p>
              <h1
                className="text-white mb-4"
                style={{
                  fontFamily: "var(--font-playfair, serif)",
                  fontSize: "clamp(2rem, 4vw, 3rem)",
                  fontWeight: 400,
                }}
              >
                Define Your Aesthetic
              </h1>
              <p className="text-white/40 font-light">
                Show us your vibe. Upload a moodboard and choose 3 words that
                define your aesthetic — we&apos;ll handle the rest.
              </p>
            </div>

            <div className="space-y-10">
              <div>
                <p className="text-[11px] tracking-widest uppercase text-white/50 mb-4">
                  Moodboard
                  <span className="text-white/20 ml-2 normal-case tracking-normal text-xs">
                    (optional but recommended)
                  </span>
                </p>
                <MoodboardUpload
                  onFileSelected={setMoodboardFile}
                  onFileClear={() => setMoodboardFile(null)}
                  selectedFile={moodboardFile}
                />
              </div>

              <div>
                <p className="text-[11px] tracking-widest uppercase text-white/50 mb-4">
                  3 Vibe Words
                  <span className="text-red-400 ml-1">*</span>
                </p>
                <VibeSelector
                  value={vibeWords}
                  onChange={setVibeWords}
                  maxWords={3}
                />
              </div>
            </div>

            <div className="mt-12 flex items-center justify-between">
              <Link
                href="/"
                className="text-xs tracking-widest uppercase text-white/30 hover:text-white/50 transition-colors"
              >
                ← Back
              </Link>
              <Button
                variant="gold"
                onClick={handleStep1Submit}
                disabled={!canProceedStep1}
              >
                Continue to Body Profile →
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Body */}
        {step === 2 && (
          <div className="animate-fade-up">
            <div className="mb-12">
              <p className="text-[10px] tracking-[0.3em] uppercase text-[#C9A84C]/70 mb-4">
                Step 02 / 02
              </p>
              <h1
                className="text-white mb-4"
                style={{
                  fontFamily: "var(--font-playfair, serif)",
                  fontSize: "clamp(2rem, 4vw, 3rem)",
                  fontWeight: 400,
                }}
              >
                Your Body Profile
              </h1>
              <p className="text-white/40 font-light">
                Enter your measurements like a comp card. The more accurate you
                are, the better your recommendations.
              </p>
            </div>

            {error && (
              <div className="mb-8 px-4 py-3 border border-red-500/30 bg-red-500/5 text-red-400 text-sm">
                {error}
              </div>
            )}

            <BodyMeasurementsForm
              value={measurements}
              onChange={setMeasurements}
            />

            <div className="mt-12 flex items-center justify-between">
              <button
                onClick={() => setStep(1)}
                className="text-xs tracking-widest uppercase text-white/30 hover:text-white/50 transition-colors"
              >
                ← Back to Vibe
              </button>
              <Button
                variant="gold"
                onClick={handleStep2Submit}
                disabled={!canProceedStep2}
                loading={loading}
              >
                Generate My Style DNA →
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Loading */}
        {step === 3 && (
          <div className="animate-fade-in text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 border border-[#C9A84C]/30 mb-8">
              <div className="w-6 h-6 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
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
            <p className="text-white/40 text-sm font-light max-w-sm mx-auto">
              Our AI is processing your vibe profile, running body science analysis,
              and generating your Style DNA.
            </p>

            <div className="mt-12 flex flex-col gap-3 max-w-xs mx-auto">
              {[
                "Analyzing aesthetic signals",
                "Running body science engine",
                "Mapping brand sizing",
                "Generating Style DNA",
              ].map((step, i) => (
                <div
                  key={step}
                  className="flex items-center gap-3 text-left"
                  style={{ animationDelay: `${i * 500}ms` }}
                >
                  <div className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full animate-pulse" />
                  <span className="text-xs text-white/40">{step}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
