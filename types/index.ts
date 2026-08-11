// ─── Form Input ───────────────────────────────────────────────────────────────
export interface BriefFormInput {
  companyName: string;
  industry: string;
  productType: string;
  targetAudience: string;
  competitors?: string;
  budget?: string;
  timeline?: string;
  deliverables?: string;
  constraints?: string;
  extraNotes?: string;
}

// ─── AI Output — single source of truth ──────────────────────────────────────
export interface BriefAIOutput {
  projectSummary: string;

  brandAudit: {
    currentStrengths: string[];
    currentWeaknesses: string[];
    visualIdentityCritique: string;
    packagingCritique: string;
    positioningGap: string;
    overallScore: number;
    overallVerdict: string;
  };

  competitorIntelligence: {
    name: string;
    whatTheyDoWell: string;
    whereTheyFail: string;
    visualWeakness: string;
    threatLevel: "Low" | "Medium" | "High";
  }[];

  marketWhiteSpace: string;
  brandOpportunityStatement: string;

  targetPersona: {
    name: string;
    description: string;
    goals: string[];
    painPoints: string[];
  };

  moodboard: {
    colorPalette: { hex: string; name: string; role: string }[];
    colorMood: string;
    typography: {
      heading: { font: string; reason: string };
      body: { font: string; reason: string };
    };
    toneKeywords: string[];
    imageStyle: string;
    uiReferences: string[];
  };

  designDirection: {
    tone: string;
    visualStyle: string;
    principles: string[];
  };

  brandVoice: {
    description: string;
    wordsToUse: string[];
    wordsToAvoid: string[];
    sampleTaglines: string[];
    samplePackagingCopy: string;
  };

  scopeOfWork: string[];
  deliverables: string[];

  projectTimeline: {
    phase: string;
    duration: string;
    activities: string[];
  }[];

  risksAndConstraints: string[];
  nextSteps: string[];
  assumptions: string[];
}

// ─── Full Brief record (matches Prisma model) ────────────────────────────────
export interface Brief {
  id: string;
  createdAt: string;
  updatedAt: string;
  companyName: string;
  industry: string;
  productType: string;
  targetAudience: string;
  competitors?: string | null;
  budget?: string | null;
  timeline?: string | null;
  deliverables?: string | null;
  constraints?: string | null;
  extraNotes?: string | null;
  aiOutput?: BriefAIOutput | null;
  status: "PENDING" | "GENERATING" | "COMPLETED" | "FAILED";
  errorMsg?: string | null;
}

// ─── List view (used in history + dashboard) ──────────────────────────────────
export interface BriefSummary {
  id: string;
  createdAt: string;
  companyName: string;
  industry: string;
  productType: string;
  status: "PENDING" | "GENERATING" | "COMPLETED" | "FAILED";
}
