import { NextRequest, NextResponse } from "next/server";
import { analyzeBody } from "@/agents/bodyScience";
import type { AnalyzeBodyPayload } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body: AnalyzeBodyPayload = await req.json();

    // If no measurements provided (user skipped), return a minimal default profile
    if (!body.measurements || !body.measurements.height) {
      return NextResponse.json({
        measurements: {},
        proportions: {
          torsoToLegRatio: 0,
          bodyType: "regular",
          heightCategory: "average",
          waistCategory: "medium",
          colorUndertone: "neutral",
        },
        fitAnalysis: "Add measurements to unlock fit-specific recommendations.",
        colorTheory: "Add hair and eye color to unlock color theory recommendations.",
        sizeMappings: [],
        createdAt: new Date().toISOString(),
      });
    }

    const bodyProfile = await analyzeBody(body);
    return NextResponse.json(bodyProfile);
  } catch (error) {
    console.error("[analyze-body]", error);
    return NextResponse.json(
      { error: "Failed to analyze body profile" },
      { status: 500 }
    );
  }
}
