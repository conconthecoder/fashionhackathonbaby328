import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey || apiKey === "PASTE_GOOGLE_AI_STUDIO_KEY_HERE") {
    return NextResponse.json({ error: "Google AI API key not configured" }, { status: 503 });
  }

  const { name, brand, category, colors } = await req.json();
  if (!name || !brand) {
    return NextResponse.json({ error: "Missing product info" }, { status: 400 });
  }

  const colorStr = Array.isArray(colors) && colors.length > 0 ? colors.join(", ") : "neutral";
  const prompt = `Clean fashion product photography. ${brand} ${name}. Color: ${colorStr}. Category: ${category || "clothing"}. Ghost mannequin or flat lay shot on pure white background. Soft studio lighting, high resolution, editorial quality. No text, no watermarks.`;

  // Try Imagen 3 first
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instances: [{ prompt }],
          parameters: { sampleCount: 1, aspectRatio: "3:4" },
        }),
      }
    );

    if (res.ok) {
      const data = await res.json();
      const img = data?.predictions?.[0];
      if (img?.bytesBase64Encoded) {
        const mime = img.mimeType || "image/png";
        return NextResponse.json({ imageDataUrl: `data:${mime};base64,${img.bytesBase64Encoded}` });
      }
    }
  } catch { /* fall through to Gemini */ }

  // Fallback: Gemini 2.0 Flash image generation
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["IMAGE"] },
        }),
      }
    );

    if (res.ok) {
      const data = await res.json();
      const part = data?.candidates?.[0]?.content?.parts?.find(
        (p: { inlineData?: { mimeType: string; data: string }; text?: string }) => p.inlineData
      );
      if (part?.inlineData) {
        const { mimeType, data: b64 } = part.inlineData;
        return NextResponse.json({ imageDataUrl: `data:${mimeType};base64,${b64}` });
      }
    }
  } catch { /* no image */ }

  return NextResponse.json({ imageDataUrl: null });
}
