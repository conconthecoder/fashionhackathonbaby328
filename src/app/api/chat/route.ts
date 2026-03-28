import { NextRequest } from "next/server";
import { streamText } from "@/lib/claude";
import type { ChatPayload } from "@/types";

const CHAT_SYSTEM_PROMPT = `You are FitVision's AI Stylist — a world-class personal stylist with deep expertise in:
- Fashion fit science (proportions, cuts, silhouettes)
- Brand-specific sizing differences
- Color theory and how it applies to personal coloring
- Current trends across luxury, contemporary, and street fashion
- Real product knowledge (actual brands, price points, where to buy)

Your tone: Direct, confident, knowledgeable. Like a stylist at a high-end boutique who actually knows you.
Never vague — always specific. Reference measurements when relevant.
Recommend real brands and specific pieces when asked.
Format responses with markdown when helpful (bold key terms, bullet lists for multiple options).

If the user has provided their Style DNA context, reference it throughout the conversation.`;

function buildSystemPrompt(styleDNA?: ChatPayload["styleDNA"]): string {
  if (!styleDNA) return CHAT_SYSTEM_PROMPT;

  const { vibeProfile, bodyProfile, headline, keyPieces, colorRecommendations } = styleDNA;
  const m = bodyProfile.measurements;

  return `${CHAT_SYSTEM_PROMPT}

---
USER'S STYLE DNA:
- Profile: ${headline}
- Vibe: ${vibeProfile.vibeWords.join(", ")}
- Archetypes: ${vibeProfile.styleArchetypes.join(", ")}
- Formality: ${vibeProfile.formalityLevel}

BODY MEASUREMENTS:
- Height: ${Math.floor(m.height / 12)}'${m.height % 12}"
- Waist: ${m.waist}"
- Suit: ${m.suitUS} US / ${m.suitEU} EU
- Collar: ${m.collar}"
- Inseam: ${m.inseam}"
- Hair: ${m.hairColor} / Eyes: ${m.eyeColor}
- Body Type: ${bodyProfile.proportions.bodyType}
- Color Undertone: ${bodyProfile.proportions.colorUndertone}

FIT ANALYSIS: ${bodyProfile.fitAnalysis}
COLOR THEORY: ${bodyProfile.colorTheory}

KEY PIECES: ${keyPieces.join(", ")}
RECOMMENDED COLORS: ${colorRecommendations.join(", ")}

Always reference this context when giving advice. Be specific about why things work for THIS person's measurements and vibe.`;
}

export async function POST(req: NextRequest) {
  try {
    const body: ChatPayload = await req.json();

    if (!body.messages || body.messages.length === 0) {
      return new Response("Messages are required", { status: 400 });
    }

    const systemPrompt = buildSystemPrompt(body.styleDNA);

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const text of streamText(systemPrompt, body.messages)) {
            const data = `data: ${JSON.stringify({ text })}\n\n`;
            controller.enqueue(encoder.encode(data));
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (error) {
          console.error("[chat stream]", error);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ text: "\n\nI encountered an error. Please try again." })}\n\n`
            )
          );
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("[chat]", error);
    return new Response("Failed to process chat", { status: 500 });
  }
}
