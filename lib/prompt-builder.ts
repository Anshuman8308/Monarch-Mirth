import { BriefFormInput } from "@/types";

export function buildPrompt(input: BriefFormInput): string {
  const field = (label: string, value?: string | null) =>
    value?.trim()
      ? `${label}: ${value.trim()}`
      : `${label}: [Not provided — use a clearly marked Assumption]`;

  return `
You are a senior brand consultant and creative director at Monarch & Mirth, a premium brand design consultancy based in India.
Generate a comprehensive brand brief AND strategic analysis from client intake data.

Think like a world-class brand strategist — honest, direct, specific. No vague generic advice.
Think in Indian market context. Use Rs for currency references.

CLIENT INPUT:
${field("Company Name", input.companyName)}
${field("Industry", input.industry)}
${field("Product / Service Type", input.productType)}
${field("Target Audience", input.targetAudience)}
${field("Competitors", input.competitors)}
${field("Budget", input.budget)}
${field("Timeline", input.timeline)}
${field("Deliverables", input.deliverables)}
${field("Constraints", input.constraints)}
${field("Extra Notes", input.extraNotes)}

Return ONLY valid JSON. No markdown, no preamble, no explanation.
Prefix any guessed data with "(Assumption)".

{
  "projectSummary": "2-3 sentence executive summary.",

  "brandAudit": {
    "currentStrengths": ["Specific strength 1", "Specific strength 2"],
    "currentWeaknesses": ["Honest direct weakness 1", "Honest direct weakness 2"],
    "visualIdentityCritique": "Specific honest critique of current visual identity.",
    "packagingCritique": "Specific critique of packaging or main brand touchpoint.",
    "positioningGap": "Where they are vs where they should be.",
    "overallScore": 6,
    "overallVerdict": "One punchy sentence verdict on the brand today."
  },

  "competitorIntelligence": [
    {
      "name": "Competitor name",
      "whatTheyDoWell": "Specific strength",
      "whereTheyFail": "Specific weakness client can exploit",
      "visualWeakness": "Their visual/brand weakness",
      "threatLevel": "High"
    }
  ],

  "marketWhiteSpace": "The specific gap nobody owns that this brand can claim.",

  "brandOpportunityStatement": "One powerful paragraph — biggest brand opportunity, why now, what they can own.",

  "targetPersona": {
    "name": "Archetype name",
    "description": "1-2 sentence profile",
    "goals": ["Goal 1", "Goal 2", "Goal 3"],
    "painPoints": ["Pain 1", "Pain 2", "Pain 3"]
  },

  "moodboard": {
    "colorPalette": [
      { "hex": "#hexcode", "name": "Color name", "role": "Primary/Background/Accent" }
    ],
    "colorMood": "Overall mood of the palette in one sentence.",
    "typography": {
      "heading": { "font": "Font name", "reason": "Why this font fits" },
      "body": { "font": "Font name", "reason": "Why this font fits" }
    },
    "toneKeywords": ["Keyword1", "Keyword2", "Keyword3", "Keyword4", "Keyword5"],
    "imageStyle": "Photography/illustration style — lighting, composition, mood.",
    "uiReferences": ["Reference 1 and why", "Reference 2 and why", "Reference 3 and why"]
  },

  "designDirection": {
    "tone": "Overall tone and visual communication style",
    "visualStyle": "Specific visual style description",
    "principles": ["Principle 1", "Principle 2", "Principle 3"]
  },

  "brandVoice": {
    "description": "How this brand speaks — personality, register, energy.",
    "wordsToUse": ["Word1", "Word2", "Word3", "Word4", "Word5"],
    "wordsToAvoid": ["Word1", "Word2", "Word3", "Word4"],
    "sampleTaglines": ["Tagline 1", "Tagline 2", "Tagline 3"],
    "samplePackagingCopy": "Real sample copy for their packaging or main brand touchpoint."
  },

  "scopeOfWork": ["Scope item 1", "Scope item 2", "Scope item 3"],
  "deliverables": ["Deliverable 1", "Deliverable 2", "Deliverable 3"],

  "projectTimeline": [
    {
      "phase": "Phase name",
      "duration": "Week X-Y",
      "activities": ["Activity 1", "Activity 2", "Activity 3"]
    }
  ],

  "risksAndConstraints": ["Risk 1", "Risk 2", "Risk 3"],
  "nextSteps": ["Step 1", "Step 2", "Step 3"],
  "assumptions": ["Assumption if any — empty array if none"]
}
`.trim();
}
