import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  }).format(new Date(date));
}

export function formatRelativeTime(date: string | Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}

/** Convert BriefAIOutput to plain text for clipboard copy */
export function briefToPlainText(o: {
  projectSummary?: string;
  brandOpportunityStatement?: string;
  brandAudit?: { overallScore?: number; overallVerdict?: string; currentStrengths?: string[]; currentWeaknesses?: string[] };
  competitorIntelligence?: { name?: string; threatLevel?: string; whatTheyDoWell?: string; whereTheyFail?: string }[];
  targetPersona?: { name?: string; description?: string };
  brandVoice?: { description?: string; sampleTaglines?: string[] };
  scopeOfWork?: string[];
  deliverables?: string[];
  risksAndConstraints?: string[];
  nextSteps?: string[];
}): string {
  const lines: string[] = ["# Brand Brief — Monarch & Mirth\n"];

  if (o.projectSummary) lines.push(`## Project Summary\n${o.projectSummary}\n`);
  if (o.brandOpportunityStatement) lines.push(`## Brand Opportunity\n${o.brandOpportunityStatement}\n`);

  if (o.brandAudit) {
    lines.push(`## Brand Audit (${o.brandAudit.overallScore}/10)\n${o.brandAudit.overallVerdict}`);
    if (o.brandAudit.currentStrengths?.length) lines.push(`Strengths: ${o.brandAudit.currentStrengths.join(", ")}`);
    if (o.brandAudit.currentWeaknesses?.length) lines.push(`Weaknesses: ${o.brandAudit.currentWeaknesses.join(", ")}\n`);
  }

  if (o.competitorIntelligence?.length) {
    lines.push("## Competitor Intelligence");
    o.competitorIntelligence.forEach(c =>
      lines.push(`- ${c.name} (${c.threatLevel}): Strength — ${c.whatTheyDoWell}. Weakness — ${c.whereTheyFail}`)
    );
    lines.push("");
  }

  if (o.targetPersona) lines.push(`## Target Persona\n${o.targetPersona.name}: ${o.targetPersona.description}\n`);

  if (o.brandVoice) {
    lines.push(`## Brand Voice\n${o.brandVoice.description}`);
    if (o.brandVoice.sampleTaglines?.length) lines.push(`Taglines: ${o.brandVoice.sampleTaglines.join(" | ")}\n`);
  }

  if (o.scopeOfWork?.length) lines.push(`## Scope of Work\n${o.scopeOfWork.map(s => `- ${s}`).join("\n")}\n`);
  if (o.deliverables?.length) lines.push(`## Deliverables\n${o.deliverables.map(d => `- ${d}`).join("\n")}\n`);
  if (o.risksAndConstraints?.length) lines.push(`## Risks\n${o.risksAndConstraints.map(r => `- ${r}`).join("\n")}\n`);
  if (o.nextSteps?.length) lines.push(`## Next Steps\n${o.nextSteps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`);

  return lines.join("\n");
}
