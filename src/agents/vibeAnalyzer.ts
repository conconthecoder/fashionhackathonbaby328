import { generateText, analyzeImageWithText } from "@/lib/claude";
import type { VibeProfile, ColorPalette, AnalyzeVibePayload } from "@/types";

const VIBE_SYSTEM_PROMPT = `You are FitVision's Vibe Analyzer — an expert fashion AI trained on editorial styling,
color theory, and global style trends. Your role is to analyze aesthetic signals (moodboard images + vibe words)
and extract a precise style profile.

You respond ONLY with valid JSON. No markdown, no explanation, just the JSON object.

Analyze with the eye of a senior fashion editor at a luxury magazine. Be specific and opinionated.`;

const VIBE_PROMPT_TEMPLATE = (vibeWords: string[]) => `
Analyze the aesthetic signals provided and return a VibeProfile JSON object with this exact structure:
{
  "vibeWords": ["${vibeWords[0]}", "${vibeWords[1]}", "${vibeWords[2]}"],
  "colorPalette": {
    "primary": ["#hex1", "#hex2", "#hex3"],
    "accent": ["#hex1", "#hex2"],
    "neutral": ["#hex1", "#hex2", "#hex3"],
    "dominant": "#hex"
  },
  "silhouettePreferences": ["preference1", "preference2", "preference3"],
  "styleArchetypes": ["archetype1", "archetype2"],
  "textureThemes": ["theme1", "theme2", "theme3"],
  "formalityLevel": "casual|smart-casual|business|formal|black-tie"
}

User's vibe words: ${vibeWords.join(", ")}

Infer the color palette from the vibe words. For "minimal" + "elevated" + "monochrome" → muted blacks, whites, grays.
For "streetwear" → urban palettes. For "old money" → navy, camel, white, gold.

Return ONLY the JSON, no other text.`;

const IMAGE_VIBE_PROMPT = (vibeWords: string[]) => `
Analyze this moodboard image combined with these vibe words: ${vibeWords.join(", ")}

Extract the exact color palette from the image. Identify silhouette patterns, style archetypes visible,
and texture/fabric themes present.

Return a VibeProfile JSON object with this exact structure:
{
  "vibeWords": ["${vibeWords[0]}", "${vibeWords[1]}", "${vibeWords[2]}"],
  "colorPalette": {
    "primary": ["#hex1", "#hex2", "#hex3"],
    "accent": ["#hex1", "#hex2"],
    "neutral": ["#hex1", "#hex2", "#hex3"],
    "dominant": "#hex"
  },
  "silhouettePreferences": ["tailored", "slim-fit", etc.],
  "styleArchetypes": ["Old Money", "Minimal Luxury", etc.],
  "textureThemes": ["matte", "fine wool", etc.],
  "formalityLevel": "casual|smart-casual|business|formal|black-tie"
}

Return ONLY the JSON, no other text.`;

export async function analyzeVibe(payload: AnalyzeVibePayload): Promise<VibeProfile> {
  let rawJson: string;

  if (payload.moodboardBase64 && payload.moodboardMimeType) {
    const mimeType = payload.moodboardMimeType as
      | "image/jpeg"
      | "image/png"
      | "image/gif"
      | "image/webp";

    rawJson = await analyzeImageWithText(
      VIBE_SYSTEM_PROMPT,
      payload.moodboardBase64,
      mimeType,
      IMAGE_VIBE_PROMPT(payload.vibeWords)
    );
  } else {
    rawJson = await generateText(
      VIBE_SYSTEM_PROMPT,
      VIBE_PROMPT_TEMPLATE(payload.vibeWords)
    );
  }

  const cleaned = rawJson.trim().replace(/^```json\n?/, "").replace(/\n?```$/, "");

  try {
    const parsed = JSON.parse(cleaned) as VibeProfile;
    return {
      ...parsed,
      vibeWords: payload.vibeWords,
      createdAt: new Date().toISOString(),
    };
  } catch {
    return buildFallbackVibeProfile(payload.vibeWords);
  }
}

function buildFallbackVibeProfile(vibeWords: [string, string, string]): VibeProfile {
  const palettes: Record<string, ColorPalette> = {
    minimal: {
      primary: ["#FFFFFF", "#F5F5F5", "#E0E0E0"],
      accent: ["#000000", "#1A1A1A"],
      neutral: ["#888888", "#CCCCCC", "#EEEEEE"],
      dominant: "#FFFFFF",
    },
    streetwear: {
      primary: ["#000000", "#1A1A1A", "#2D2D2D"],
      accent: ["#FF3B30", "#FFCC00"],
      neutral: ["#888888", "#444444", "#CCCCCC"],
      dominant: "#000000",
    },
    default: {
      primary: ["#1A1A2E", "#16213E", "#0F3460"],
      accent: ["#C9A84C", "#E8C97A"],
      neutral: ["#888888", "#CCCCCC", "#F5F5F5"],
      dominant: "#1A1A2E",
    },
  };

  const key = vibeWords[0].toLowerCase();
  const palette = palettes[key] || palettes.default;

  return {
    vibeWords,
    colorPalette: palette,
    silhouettePreferences: ["tailored", "slim-fit"],
    styleArchetypes: ["Contemporary", "Modern"],
    textureThemes: ["clean lines", "structured"],
    formalityLevel: "smart-casual",
    createdAt: new Date().toISOString(),
  };
}
