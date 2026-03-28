import { generateText } from "@/lib/claude";
import type { BodyProfile, Measurements, Proportions, SizeMapping, AnalyzeBodyPayload } from "@/types";

const BODY_SYSTEM_PROMPT = `You are FitVision's Body Science Engine — an expert in fashion fit, clothing proportions,
color theory, and cross-brand size mapping. You have deep knowledge of:

- How body proportions affect garment fit (torso-to-leg ratio, shoulder-to-waist ratio)
- Which cuts work for different body types and heights
- Brand-specific sizing differences (Zara vs SuitSupply vs Uniqlo, etc.)
- Color theory based on natural coloring (hair, eyes, skin undertone)
- Professional styling frameworks used by top fashion stylists

You respond ONLY with valid JSON. No markdown, no explanation, just the JSON object.`;

function buildBodyPrompt(m: Measurements): string {
  return `
Analyze these body measurements and return a BodyProfile JSON with this exact structure:
{
  "measurements": ${JSON.stringify(m)},
  "proportions": {
    "torsoToLegRatio": 0.0,
    "shoulderToWaistRatio": 0.0,
    "bodyType": "athletic|slim|regular|broad",
    "heightCategory": "short|average|tall|extra-tall",
    "waistCategory": "slim|medium|full",
    "colorUndertone": "warm|cool|neutral"
  },
  "fitAnalysis": "2-3 sentence expert analysis of what cuts/styles work for this body",
  "colorTheory": "2-3 sentence analysis of ideal colors based on hair/eye coloring",
  "sizeMappings": [
    { "brand": "Zara", "category": "suits", "recommendedSize": "38R", "fitNote": "..." },
    { "brand": "SuitSupply", "category": "suits", "recommendedSize": "38R", "fitNote": "..." },
    { "brand": "Uniqlo", "category": "trousers", "recommendedSize": "30x32", "fitNote": "..." },
    { "brand": "H&M", "category": "dress shirts", "recommendedSize": "M/15.5", "fitNote": "..." }
  ]
}

Measurements to analyze:
- Height: ${m.height}" (${Math.floor(m.height / 12)}'${m.height % 12}")
- Waist: ${m.waist}"
- Suit: ${m.suitUS} US / ${m.suitEU} EU
- Collar: ${m.collar}"
- Inseam: ${m.inseam}"
- Shoe: US ${m.shoeUS}
- Hair: ${m.hairColor}
- Eyes: ${m.eyeColor}

Calculate torsoToLegRatio as (height - inseam) / inseam rounded to 2 decimal places.
Height above 76" = extra-tall, 70-76" = tall, 65-70" = average, below 65" = short.
Waist below 32" = slim, 32-36" = medium, above 36" = full.

Return ONLY the JSON, no other text.`;
}

export async function analyzeBody(payload: AnalyzeBodyPayload): Promise<BodyProfile> {
  const rawJson = await generateText(
    BODY_SYSTEM_PROMPT,
    buildBodyPrompt(payload.measurements)
  );

  const cleaned = rawJson.trim().replace(/^```json\n?/, "").replace(/\n?```$/, "");

  try {
    const parsed = JSON.parse(cleaned) as BodyProfile;
    return {
      ...parsed,
      createdAt: new Date().toISOString(),
    };
  } catch {
    return buildFallbackBodyProfile(payload.measurements);
  }
}

function buildFallbackBodyProfile(m: Measurements): BodyProfile {
  const torsoToLegRatio = Math.round(((m.height - m.inseam) / m.inseam) * 100) / 100;
  const heightCategory: Proportions["heightCategory"] =
    m.height >= 76 ? "extra-tall" : m.height >= 70 ? "tall" : m.height >= 65 ? "average" : "short";
  const waistCategory: Proportions["waistCategory"] =
    m.waist < 32 ? "slim" : m.waist <= 36 ? "medium" : "full";
  const colorUndertone: Proportions["colorUndertone"] =
    m.hairColor.toLowerCase().includes("black") || m.hairColor.toLowerCase().includes("dark")
      ? "warm"
      : m.hairColor.toLowerCase().includes("blonde")
      ? "cool"
      : "neutral";

  const sizeMappings: SizeMapping[] = [
    { brand: "Zara", category: "suits", recommendedSize: m.suitUS, fitNote: "Runs slim — standard fit" },
    { brand: "SuitSupply", category: "suits", recommendedSize: m.suitUS, fitNote: "True to size, great construction" },
    { brand: "Uniqlo", category: "trousers", recommendedSize: `${m.waist}x${m.inseam}`, fitNote: "Hem may need adjustment" },
    { brand: "H&M", category: "dress shirts", recommendedSize: `${m.collar}"`, fitNote: "Slim line recommended" },
  ];

  return {
    measurements: m,
    proportions: {
      torsoToLegRatio,
      bodyType: m.waist < 32 ? "slim" : "regular",
      heightCategory,
      waistCategory,
      colorUndertone,
    },
    fitAnalysis: `At ${Math.floor(m.height / 12)}'${m.height % 12}" with a ${m.waist}" waist, slim-fit and tailored cuts will serve you best. Your ${m.inseam}" inseam indicates longer leg proportions — look for high-rise or regular-rise trousers.`,
    colorTheory: `${m.hairColor} hair with ${m.eyeColor} eyes suggests ${colorUndertone} undertones. Navy, charcoal, and earth tones will complement your natural coloring.`,
    sizeMappings,
    createdAt: new Date().toISOString(),
  };
}
