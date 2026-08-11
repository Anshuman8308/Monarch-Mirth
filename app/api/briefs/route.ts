import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  companyName:    z.string().min(1, "Company name is required"),
  industry:       z.string().min(1, "Industry is required"),
  productType:    z.string().min(1, "Product/service type is required"),
  targetAudience: z.string().min(1, "Target audience is required"),
  competitors:    z.string().optional(),
  budget:         z.string().optional(),
  timeline:       z.string().optional(),
  deliverables:   z.string().optional(),
  constraints:    z.string().optional(),
  extraNotes:     z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const industry = searchParams.get("industry");
    const search   = searchParams.get("search");

    const briefs = await prisma.brief.findMany({
      where: {
        ...(industry ? { industry: { equals: industry, mode: "insensitive" } } : {}),
        ...(search ? {
          OR: [
            { companyName: { contains: search, mode: "insensitive" } },
            { industry:    { contains: search, mode: "insensitive" } },
            { productType: { contains: search, mode: "insensitive" } },
          ],
        } : {}),
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true, createdAt: true, companyName: true,
        industry: true, productType: true, status: true,
      },
    });

    return NextResponse.json(briefs);
  } catch (err) {
    console.error("[GET /api/briefs]", err);
    return NextResponse.json({ error: "Failed to fetch briefs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = createSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const brief = await prisma.brief.create({
      data: { ...parsed.data, status: "PENDING" },
    });

    return NextResponse.json(brief, { status: 201 });
  } catch (err) {
    console.error("[POST /api/briefs]", err);
    return NextResponse.json({ error: "Failed to create brief" }, { status: 500 });
  }
}
