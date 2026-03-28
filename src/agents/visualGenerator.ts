import { generateText } from "@/lib/claude";
import type { StyleDNA } from "@/types";

const VISUAL_SYSTEM_PROMPT = `You are FitVision's Visual Generator — you create detailed prompts and descriptions
for generating visual moodboards and style cards. You think in terms of editorial fashion photography,
color theory, and visual composition.

You respond ONLY with valid JSON.`;

export interface MoodboardPrompt {
  imageGenerationPrompt: string;
  colorStory: string;
  layoutDescription: string;
  moodKeywords: string[];
  styleCaption: string;
}

export async function generateMoodboardPrompt(
  styleDNA: StyleDNA
): Promise<MoodboardPrompt> {
  const prompt = `
Based on this Style DNA, generate a moodboard prompt for visual generation.

Style DNA:
- Headline: ${styleDNA.headline}
- Vibe words: ${styleDNA.vibeProfile.vibeWords.join(", ")}
- Archetypes: ${styleDNA.vibeProfile.styleArchetypes.join(", ")}
- Color palette: ${JSON.stringify(styleDNA.vibeProfile.colorPalette)}
- Key pieces: ${styleDNA.keyPieces.join(", ")}

Return JSON:
{
  "imageGenerationPrompt": "Detailed DALL-E/Midjourney style prompt for generating this moodboard",
  "colorStory": "2-sentence description of the color story",
  "layoutDescription": "How the moodboard should be laid out visually",
  "moodKeywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "styleCaption": "Short punchy caption for the style card (max 15 words)"
}

Return ONLY JSON.`;

  const rawJson = await generateText(VISUAL_SYSTEM_PROMPT, prompt);
  const cleaned = rawJson.trim().replace(/^```json\n?/, "").replace(/\n?```$/, "");

  try {
    return JSON.parse(cleaned) as MoodboardPrompt;
  } catch {
    return {
      imageGenerationPrompt: `Editorial fashion moodboard, ${styleDNA.vibeProfile.vibeWords.join(" ")} aesthetic, luxury minimal photography`,
      colorStory: `Built around ${styleDNA.vibeProfile.colorPalette.dominant} with ${styleDNA.vibeProfile.colorPalette.accent[0]} accents.`,
      layoutDescription: "3x3 grid editorial layout with dominant center piece",
      moodKeywords: [...styleDNA.vibeProfile.vibeWords, "editorial", "fashion"],
      styleCaption: styleDNA.headline,
    };
  }
}

export function generateStyleDNACardData(styleDNA: StyleDNA): {
  title: string;
  subtitle: string;
  stats: { label: string; value: string }[];
  palette: string[];
  archetypes: string[];
} {
  const m = styleDNA.bodyProfile.measurements;
  const v = styleDNA.vibeProfile;

  return {
    title: styleDNA.headline,
    subtitle: v.vibeWords.join(" · "),
    stats: [
      { label: "Height", value: `${Math.floor(m.height / 12)}'${m.height % 12}"` },
      { label: "Suit", value: `${m.suitUS} / ${m.suitEU}EU` },
      { label: "Waist", value: `${m.waist}"` },
      { label: "Inseam", value: `${m.inseam}"` },
      { label: "Body Type", value: styleDNA.bodyProfile.proportions.bodyType },
      { label: "Undertone", value: styleDNA.bodyProfile.proportions.colorUndertone },
    ],
    palette: [
      ...v.colorPalette.primary,
      ...v.colorPalette.accent,
    ].slice(0, 5),
    archetypes: v.styleArchetypes,
  };
}
