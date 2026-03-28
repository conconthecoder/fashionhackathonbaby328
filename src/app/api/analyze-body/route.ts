import { NextRequest, NextResponse } from "next/server";
import { analyzeBody } from "@/agents/bodyScience";
import type { AnalyzeBodyPayload } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body: AnalyzeBodyPayload = await req.json();

    if (!body.measurements || !body.measurements.height) {
      return NextResponse.json(
        { error: "Measurements are required" },
        { status: 400 }
      );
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
