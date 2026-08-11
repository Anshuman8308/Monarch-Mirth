import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateBrief } from "@/lib/ai-provider";
import { BriefFormInput } from "@/types";

export async function POST(req: NextRequest) {
  let briefId: string | undefined;

  try {
    const body = await req.json();
    briefId = body.briefId as string;

    if (!briefId) {
      return NextResponse.json({ error: "briefId is required" }, { status: 400 });
    }

    const brief = await prisma.brief.findUnique({ where: { id: briefId } });
    if (!brief) {
      return NextResponse.json({ error: "Brief not found" }, { status: 404 });
    }

    // Mark as generating
    await prisma.brief.update({
      where: { id: briefId },
      data: { status: "GENERATING" },
    });

    // Build typed input from Prisma record
    const input: BriefFormInput = {
      companyName:    brief.companyName,
      industry:       brief.industry,
      productType:    brief.productType,
      targetAudience: brief.targetAudience,
      competitors:    brief.competitors  ?? undefined,
      budget:         brief.budget       ?? undefined,
      timeline:       brief.timeline     ?? undefined,
      deliverables:   brief.deliverables ?? undefined,
      constraints:    brief.constraints  ?? undefined,
      extraNotes:     brief.extraNotes   ?? undefined,
    };

    // Generate via AI — returns typed BriefAIOutput
    const aiOutput = await generateBrief(input);

    // Persist — store as JSON (Prisma Json field)
    const updated = await prisma.brief.update({
      where: { id: briefId },
      data: { aiOutput: aiOutput as object, status: "COMPLETED" },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("[POST /api/generate]", err);

    if (briefId) {
      await prisma.brief.update({
        where: { id: briefId },
        data: {
          status: "FAILED",
          errorMsg: err instanceof Error ? err.message : "Unknown error",
        },
      }).catch(console.error);
    }

    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Generation failed" },
      { status: 500 }
    );
  }
}
