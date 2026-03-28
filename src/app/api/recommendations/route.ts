import { NextRequest, NextResponse } from "next/server";
import { generateRecommendations } from "@/agents/recommendationEngine";
import type { RecommendationsPayload } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body: RecommendationsPayload = await req.json();

    if (!body.vibeProfile || !body.bodyProfile) {
      return NextResponse.json(
        { error: "vibeProfile and bodyProfile are required" },
        { status: 400 }
      );
    }

    const result = await generateRecommendations(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[recommendations]", error);
    return NextResponse.json(
      { error: "Failed to generate recommendations" },
      { status: 500 }
    );
  }
}
