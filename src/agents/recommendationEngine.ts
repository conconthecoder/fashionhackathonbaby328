import { generateText } from "@/lib/claude";
import type {
  VibeProfile,
  BodyProfile,
  StyleDNA,
  RecommendationSet,
  Recommendation,
  RecommendationsPayload,
} from "@/types";
import { generateId } from "@/lib/utils";

const RECOMMENDATION_SYSTEM_PROMPT = `You are FitVision's Recommendation Engine — a master personal stylist
who combines aesthetic intelligence with precise body science.

You generate real, shoppable clothing recommendations that match BOTH the user's vibe AND their body.
For each recommendation, you explain exactly WHY it works aesthetically AND physically.

You respond ONLY with valid JSON. No markdown, no explanation, just the JSON object.`;

function buildRecommendationPrompt(
  vibe: VibeProfile,
  body: BodyProfile,
  occasion?: string,
  count = 6
): string {
  return `
Generate ${count} clothing recommendations that match this user's combined style and body profile.

VIBE PROFILE:
- Vibe words: ${vibe.vibeWords.join(", ")}
- Style archetypes: ${vibe.styleArchetypes.join(", ")}
- Color palette: ${JSON.stringify(vibe.colorPalette)}
- Silhouette preferences: ${vibe.silhouettePreferences.join(", ")}
- Formality: ${vibe.formalityLevel}

BODY PROFILE:
- Height: ${body.measurements.height}" (${Math.floor(body.measurements.height / 12)}'${body.measurements.height % 12}")
- Suit: ${body.measurements.suitUS}
- Waist: ${body.measurements.waist}"
- Inseam: ${body.measurements.inseam}"
- Body type: ${body.proportions.bodyType}
- Height category: ${body.proportions.heightCategory}
- Color undertone: ${body.proportions.colorUndertone}

${occasion ? `OCCASION: ${occasion}` : "OCCASION: everyday / smart casual"}

Return JSON in this exact format:
{
  "headline": "One punchy headline for this style profile (max 10 words)",
  "summary": "2-3 sentence summary of the combined style + body profile",
  "keyPieces": ["must-have piece 1", "must-have piece 2", "must-have piece 3"],
  "avoidPieces": ["avoid piece 1", "avoid piece 2"],
  "colorRecommendations": ["color 1", "color 2", "color 3", "color 4"],
  "recommendations": [
    {
      "product": {
        "id": "unique-id",
        "name": "Specific Product Name",
        "brand": "Real Brand Name",
        "category": "category (e.g. blazer, trouser, shirt)",
        "price": 0,
        "currency": "USD",
        "imageUrl": "",
        "productUrl": "",
        "sizes": ["available sizes"],
        "colors": ["available colors"],
        "availableInYourSize": true
      },
      "vibeReason": "Why this matches the aesthetic",
      "bodyReason": "Why this fits the body (specific measurements)",
      "recommendedSize": "specific size recommendation",
      "confidenceScore": 0.9,
      "tags": ["tag1", "tag2"]
    }
  ]
}

Use REAL brand names (Zara, SuitSupply, Uniqlo, COS, Aritzia, Todd Snyder, Ralph Lauren, etc.).
Make vibeReason and bodyReason specific and detailed. Reference actual measurements.
confidenceScore between 0.7 and 1.0.

Return ONLY the JSON, no other text.`;
}

export async function generateRecommendations(
  payload: RecommendationsPayload
): Promise<{ styleDNA: StyleDNA; recommendationSet: RecommendationSet }> {
  const rawJson = await generateText(
    RECOMMENDATION_SYSTEM_PROMPT,
    buildRecommendationPrompt(
      payload.vibeProfile,
      payload.bodyProfile,
      payload.occasion,
      payload.count || 6
    )
  );

  const cleaned = rawJson.trim().replace(/^```json\n?/, "").replace(/\n?```$/, "");

  try {
    const parsed = JSON.parse(cleaned) as {
      headline: string;
      summary: string;
      keyPieces: string[];
      avoidPieces: string[];
      colorRecommendations: string[];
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
      occasion: payload.occasion,
      generatedAt: new Date().toISOString(),
    };

    return { styleDNA, recommendationSet };
  } catch {
    return buildFallbackOutput(payload.vibeProfile, payload.bodyProfile);
  }
}

function buildFallbackOutput(
  vibe: VibeProfile,
  body: BodyProfile
): { styleDNA: StyleDNA; recommendationSet: RecommendationSet } {
  const styleDNA: StyleDNA = {
    vibeProfile: vibe,
    bodyProfile: body,
    headline: `The ${vibe.vibeWords[0]} ${vibe.vibeWords[1]} Profile`,
    summary: `A ${vibe.formalityLevel} aesthetic anchored by ${vibe.vibeWords.join(", ")}. ${body.fitAnalysis}`,
    keyPieces: ["Tailored slim-fit trousers", "Structured blazer", "Clean white dress shirt"],
    avoidPieces: ["Oversized hoodies", "Baggy jeans"],
    colorRecommendations: ["Navy", "Charcoal", "White", "Camel"],
    createdAt: new Date().toISOString(),
  };

  const recommendationSet: RecommendationSet = {
    styleDNAId: generateId(),
    recommendations: [],
    generatedAt: new Date().toISOString(),
  };

  return { styleDNA, recommendationSet };
}
