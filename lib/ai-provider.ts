import { BriefFormInput, BriefAIOutput } from "@/types";
import { buildPrompt } from "./prompt-builder";

// ─── Gemini Provider ──────────────────────────────────────────────────────────
class GeminiProvider {
  constructor(private apiKey: string) {}

  private async getModel(jsonMode: boolean) {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(this.apiKey);
    return genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: jsonMode ? { responseMimeType: "application/json" } : {},
    });
  }

  async generate(prompt: string): Promise<string> {
    const model = await this.getModel(true);
    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  async chat(message: string, briefContext: string): Promise<string> {
    const model = await this.getModel(false);
    const prompt = `You are a senior brand consultant at Monarch & Mirth, a premium brand design consultancy in India.

The user is asking a follow-up question about an already-generated brand brief.

BRIEF CONTEXT (JSON):
${briefContext}

USER QUESTION:
${message}

Answer as a helpful, direct brand consultant. Be specific and concise.
If asked to refine something, give the refined version directly.
Keep response under 200 words unless a longer answer is clearly needed.`;
    const result = await model.generateContent(prompt);
    return result.response.text();
  }
}

// ─── Factory ──────────────────────────────────────────────────────────────────
function getProvider(): GeminiProvider {
  const provider = process.env.AI_PROVIDER ?? "gemini";
  if (provider === "gemini") {
    if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set in environment.");
    return new GeminiProvider(process.env.GEMINI_API_KEY);
  }
  throw new Error(`Unsupported AI_PROVIDER: "${provider}". Currently only "gemini" is supported.`);
}

// ─── Public API ───────────────────────────────────────────────────────────────
export async function generateBrief(input: BriefFormInput): Promise<BriefAIOutput> {
  const provider = getProvider();
  const prompt = buildPrompt(input);
  const raw = await provider.generate(prompt);
  // Strip possible markdown fences
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
  return JSON.parse(cleaned) as BriefAIOutput;
}

export async function chatWithBrief(message: string, briefContext: string): Promise<string> {
  const provider = getProvider();
  return provider.chat(message, briefContext);
}
