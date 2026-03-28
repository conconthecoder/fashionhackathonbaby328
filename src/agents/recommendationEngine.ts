import { generateText } from "@/lib/claude";
import type {
  VibeProfile,
  BodyProfile,
  StyleDNA,
  RecommendationSet,
  Recommendation,
  StyleInspiration,
  RecommendationsPayload,
} from "@/types";
import { generateId } from "@/lib/utils";

const RECOMMENDATION_SYSTEM_PROMPT = `You are FitVision's Recommendation Engine — a master personal stylist with encyclopedic knowledge of fashion, celebrity style, and body science.

You generate specific, varied, creative clothing recommendations matched to vibe AND body. Each run should feel fresh and different — explore different brands, price points, and silhouettes.

You respond ONLY with valid JSON. No markdown, no explanation.`;

function buildRecommendationPrompt(
  vibe: VibeProfile,
  body: BodyProfile,
  occasion?: string,
  count = 6
): string {
  const seed = Math.floor(Math.random() * 10000);
  return `
[VARIATION SEED: ${seed} — produce fresh, creative recommendations different from any previous run]

Generate ${count} clothing recommendations for this style profile.

VIBE: ${vibe.vibeWords.join(", ")} | Archetypes: ${vibe.styleArchetypes.join(", ")} | Formality: ${vibe.formalityLevel}
COLORS: dominant ${vibe.colorPalette.dominant}, palette ${[...vibe.colorPalette.primary, ...vibe.colorPalette.accent].join(", ")}
SILHOUETTE: ${vibe.silhouettePreferences?.join(", ") || "varied"}

BODY:
${body.measurements?.height ? `Height: ${body.measurements.height}" (${Math.floor(body.measurements.height / 12)}'${body.measurements.height % 12}") | Suit: ${body.measurements.suitUS || "?"} | Waist: ${body.measurements.waist || "?"}". Inseam: ${body.measurements.inseam || "?"}"` : "No measurements — vibe-only mode"}
${body.measurements?.height ? `Body type: ${body.proportions?.bodyType} | Undertone: ${body.proportions?.colorUndertone}` : ""}

OCCASION: ${occasion || "everyday"}

Return this exact JSON:
{
  "headline": "Short punchy style headline, max 8 words",
  "summary": "One sentence description of this look",
  "keyPieces": ["piece 1", "piece 2", "piece 3"],
  "avoidPieces": ["avoid 1", "avoid 2"],
  "colorRecommendations": ["color 1", "color 2", "color 3", "color 4"],
  "inspirations": [
    {
      "name": "Celebrity/Influencer Name",
      "role": "Actor / Musician / Model / Designer",
      "why": "One sentence — why their style matches this profile",
      "keywords": ["their", "style", "words"]
    }
  ],
  "recommendations": [
    {
      "product": {
        "id": "uid",
        "name": "Exact product name",
        "brand": "Real brand (Zara, SuitSupply, COS, Uniqlo, Todd Snyder, etc.)",
        "category": "blazer / trouser / shirt / etc.",
        "price": 150,
        "currency": "USD",
        "imageUrl": "",
        "productUrl": "",
        "sizes": ["S", "M", "L"],
        "colors": ["navy", "black"],
        "availableInYourSize": true
      },
      "vibeReason": "Why it fits the aesthetic (1 sentence)",
      "bodyReason": "Why it fits the body (1 sentence, reference measurements if available)",
      "recommendedSize": "M / 38R / etc.",
      "confidenceScore": 0.92,
      "tags": ["tag1", "tag2"]
    }
  ]
}

Rules:
- Include 3 style inspirations (celebrities/icons with matching aesthetic)
- Mix brands from budget to premium
- Be SPECIFIC — name exact products, not generic descriptions
- Vary silhouettes and categories across the 6 items (don't recommend 3 blazers)
- Make colorRecommendations specific hex or named colors that match the palette

Return ONLY the JSON.`;
}

export async function generateRecommendations(
  payload: RecommendationsPayload
): Promise<{ styleDNA: StyleDNA; recommendationSet: RecommendationSet }> {
  const rawJson = await generateText(
    RECOMMENDATION_SYSTEM_PROMPT,
    buildRecommendationPrompt(payload.vibeProfile, payload.bodyProfile, payload.occasion, payload.count || 6)
  );

  const cleaned = rawJson.trim().replace(/^```json\n?/, "").replace(/\n?```$/, "");

  try {
    const parsed = JSON.parse(cleaned) as {
      headline: string;
      summary: string;
      keyPieces: string[];
      avoidPieces: string[];
      colorRecommendations: string[];
      inspirations: StyleInspiration[];
      recommendations: Recommendation[];
    };

    const recommendations: Recommendation[] = parsed.recommendations.map((r) => ({
      ...r,
      id: generateId(),
      product: { ...r.product, id: generateId() },
    }));

    const styleDNA: StyleDNA = {
      vibeProfile: payload.vibeProfile,
      bodyProfile: payload.bodyProfile,
      headline: parsed.headline,
      summary: parsed.summary,
      keyPieces: parsed.keyPieces,
      avoidPieces: parsed.avoidPieces,
      colorRecommendations: parsed.colorRecommendations,
      createdAt: new Date().toISOString(),
    };

    const recommendationSet: RecommendationSet = {
      styleDNAId: generateId(),
      recommendations,
      inspirations: parsed.inspirations || [],
      occasion: payload.occasion,
      generatedAt: new Date().toISOString(),
    };

    return { styleDNA, recommendationSet };
  } catch {
    return buildFallbackOutput(payload.vibeProfile, payload.bodyProfile);
  }
}

function buildFallbackOutput(vibe: VibeProfile, body: BodyProfile): { styleDNA: StyleDNA; recommendationSet: RecommendationSet } {
  return {
    styleDNA: {
      vibeProfile: vibe,
      bodyProfile: body,
      headline: `The ${vibe.vibeWords[0]} Profile`,
      summary: `${vibe.formalityLevel} aesthetic built around ${vibe.vibeWords.join(", ")}.`,
      keyPieces: ["Tailored trousers", "Structured blazer", "Clean shirt"],
      avoidPieces: ["Oversized fits", "Bulky layers"],
      colorRecommendations: ["Navy", "Charcoal", "White", "Camel"],
      createdAt: new Date().toISOString(),
    },
    recommendationSet: {
      styleDNAId: generateId(),
      recommendations: [],
      inspirations: [],
      generatedAt: new Date().toISOString(),
    },
  };
}
