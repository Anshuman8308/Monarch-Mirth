import { NextRequest, NextResponse } from "next/server";
import { chatWithBrief } from "@/lib/ai-provider";

export async function POST(req: NextRequest) {
  try {
    const { message, briefContext } = await req.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: "message is required" }, { status: 400 });
    }
    if (!briefContext) {
      return NextResponse.json({ error: "briefContext is required" }, { status: 400 });
    }

    const reply = await chatWithBrief(message, briefContext);
    return NextResponse.json({ reply });
  } catch (err) {
    console.error("[POST /api/chat]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat failed" },
      { status: 500 }
    );
  }
}
