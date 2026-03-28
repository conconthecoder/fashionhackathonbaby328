import { NextRequest, NextResponse } from "next/server";
import { analyzeVibe } from "@/agents/vibeAnalyzer";
import type { AnalyzeVibePayload } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body: AnalyzeVibePayload = await req.json();

    if (!body.vibeWords || body.vibeWords.length !== 3) {
      return NextResponse.json(
        { error: "Exactly 3 vibe words are required" },
        { status: 400 }
      );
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
