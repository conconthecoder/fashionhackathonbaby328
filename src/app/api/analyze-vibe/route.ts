import { NextRequest, NextResponse } from "next/server";
import { analyzeVibe } from "@/agents/vibeAnalyzer";
import type { AnalyzeVibePayload } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body: AnalyzeVibePayload = await req.json();

    if (!body.vibeWords || body.vibeWords.length < 1) {
      return NextResponse.json(
        { error: "At least 1 vibe word is required" },
        { status: 400 }
      );
    }

    // Pad to 3 so agent prompts always have [0], [1], [2]
    while (body.vibeWords.length < 3) {
      body.vibeWords.push(body.vibeWords[0]);
    }

    const vibeProfile = await analyzeVibe(body);
    return NextResponse.json(vibeProfile);
  } catch (error) {
    console.error("[analyze-vibe]", error);
    return NextResponse.json(
      { error: "Failed to analyze vibe profile" },
      { status: 500 }
    );
  }
}
