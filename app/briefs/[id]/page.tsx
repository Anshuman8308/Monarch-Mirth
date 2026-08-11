"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/Button";
import { Card, CardSection } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Brief, BriefAIOutput } from "@/types";
import { briefToPlainText, formatDate } from "@/lib/utils";

// ─── Shared style constants ───────────────────────────────────────────────────
const SL = (color = "var(--gold)"): React.CSSProperties => ({
  fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.1em",
  textTransform: "uppercase", color, marginBottom: "0.875rem",
});
const TL: React.CSSProperties = {
  fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.08em",
  textTransform: "uppercase", color: "var(--muted-fg)", marginBottom: "0.375rem",
};
const LS: React.CSSProperties = {
  listStyle: "none", padding: 0, margin: 0,
  display: "flex", flexDirection: "column", gap: "0.375rem",
};
const LI: React.CSSProperties = { fontSize: "0.875rem", lineHeight: 1.65 };

function Section({ title, dark, accent, children }: {
  title: string; dark?: boolean; accent?: boolean; children: React.ReactNode;
}) {
  const bg = dark ? "var(--primary)" : accent ? "var(--foreground)" : "var(--card)";
  const bd = !dark && !accent ? "1px solid var(--card-border)" : undefined;
  const labelColor = dark || accent ? "var(--gold)" : "var(--gold)";
  const textColor  = dark || accent ? "var(--primary-fg)" : undefined;
  return (
    <Card style={{ background: bg, border: bd }}>
      <CardSection style={{ color: textColor }}>
        <p style={SL(labelColor)}>{title}</p>
        {children}
      </CardSection>
    </Card>
  );
}

export default function BriefDetailPage() {
  const { id }     = useParams<{ id: string }>();
  const router     = useRouter();
  const contentRef = useRef<HTMLDivElement>(null);

  const [brief,    setBrief]    = useState<Brief | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [copied,   setCopied]   = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Chat state
  const [chatOpen,     setChatOpen]     = useState(false);
  const [chatInput,    setChatInput]    = useState("");
  const [chatLoading,  setChatLoading]  = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "ai"; text: string }[]>([]);

  // ─── Fetch + poll ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    let interval: ReturnType<typeof setInterval>;

    async function load() {
      const res = await fetch(`/api/briefs/${id}`);
      if (!res.ok) { setLoading(false); return; }
      const data: Brief = await res.json();
      setBrief(data);
      setLoading(false);

      if (data.status === "PENDING" || data.status === "GENERATING") {
        interval = setInterval(async () => {
          const r = await fetch(`/api/briefs/${id}`);
          if (!r.ok) return;
          const d: Brief = await r.json();
          setBrief(d);
          if (d.status === "COMPLETED" || d.status === "FAILED") clearInterval(interval);
        }, 2500);
      }
    }

    load();
    return () => clearInterval(interval);
  }, [id]);

  // ─── Actions ──────────────────────────────────────────────────────────────
  async function handleDelete() {
    if (!confirm("Delete this brief permanently?")) return;
    setDeleting(true);
    await fetch(`/api/briefs/${id}`, { method: "DELETE" });
    router.push("/history");
  }

  async function handleCopy() {
    if (!brief?.aiOutput) return;
    await navigator.clipboard.writeText(briefToPlainText(brief.aiOutput));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleExportPDF() {
    if (!brief?.aiOutput) return;
    const { default: jsPDF } = await import("jspdf");
    const doc  = new jsPDF({ format: "a4", unit: "mm" });
    const text = briefToPlainText(brief.aiOutput);
    let y = 20;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    text.split("\n").forEach(line => {
      if (y > 275) { doc.addPage(); y = 20; }
      if (line.startsWith("## ")) {
        doc.setFontSize(13); doc.setFont("helvetica", "bold");
        doc.text(line.replace("## ", ""), 20, y);
        doc.setFontSize(10); doc.setFont("helvetica", "normal"); y += 7;
      } else if (line.startsWith("# ")) {
        doc.setFontSize(18); doc.setFont("helvetica", "bold");
        doc.text(line.replace("# ", ""), 20, y);
        doc.setFontSize(10); doc.setFont("helvetica", "normal"); y += 10;
      } else if (!line.trim()) { y += 4; }
      else {
        const wrapped = doc.splitTextToSize(line, 170);
        doc.text(wrapped, 20, y); y += wrapped.length * 5;
      }
    });
    doc.save(`${brief.companyName}-brand-brief.pdf`);
  }

  async function handleChat() {
    if (!chatInput.trim() || !brief?.aiOutput) return;
    const msg = chatInput.trim();
    setChatMessages(m => [...m, { role: "user", text: msg }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, briefContext: JSON.stringify(brief.aiOutput) }),
      });
      const data = await res.json();
      setChatMessages(m => [...m, { role: "ai", text: data.reply ?? data.error ?? "Error" }]);
    } catch {
      setChatMessages(m => [...m, { role: "ai", text: "Something went wrong. Try again." }]);
    }
    setChatLoading(false);
  }

  // ─── Loading skeleton ─────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      <Header />
      <main style={{ maxWidth: "960px", margin: "0 auto", padding: "3rem 2rem" }}>
        {[1,2,3].map(i => (
          <div key={i} className="animate-pulse-soft"
            style={{ height: "100px", background: "var(--muted)", borderRadius: "0.75rem", marginBottom: "1rem" }} />
        ))}
      </main>
    </div>
  );

  // ─── Not found ────────────────────────────────────────────────────────────
  if (!brief) return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      <Header />
      <main style={{ maxWidth: "960px", margin: "0 auto", padding: "3rem 2rem", textAlign: "center" }}>
        <p style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>✦</p>
        <p style={{ fontWeight: 500 }}>Brief not found</p>
        <a href="/history" style={{ fontSize: "0.875rem", color: "var(--muted-fg)" }}>← Back to History</a>
      </main>
    </div>
  );

  const o = brief.aiOutput as BriefAIOutput | null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      <Header />
      <main style={{ maxWidth: "960px", margin: "0 auto", padding: "3rem 2rem" }}>

        {/* ── Page header ── */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2.5rem", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <p style={{ fontSize: "0.75rem", color: "var(--muted-fg)", marginBottom: "0.5rem" }}>
              <a href="/" style={{ color: "inherit", textDecoration: "none" }}>Dashboard</a> ·{" "}
              <a href="/history" style={{ color: "inherit", textDecoration: "none" }}>History</a> · {brief.companyName}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
              <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.75rem", letterSpacing: "-0.03em" }}>
                {brief.companyName}
              </h1>
              <StatusBadge status={brief.status} />
            </div>
            <p style={{ color: "var(--muted-fg)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
              {brief.industry} · {brief.productType} · {formatDate(brief.createdAt)}
            </p>
          </div>
          {o && (
            <div style={{ display: "flex", gap: "0.625rem", flexShrink: 0, flexWrap: "wrap" }}>
              <Button variant="secondary" size="sm" onClick={() => setChatOpen(v => !v)}>
                {chatOpen ? "Close Assistant" : "💬 Brief Assistant"}
              </Button>
              <Button variant="secondary" size="sm" onClick={handleCopy}>{copied ? "Copied!" : "Copy"}</Button>
              <Button variant="secondary" size="sm" onClick={handleExportPDF}>Export PDF</Button>
              <Button variant="danger"    size="sm" loading={deleting} onClick={handleDelete}>Delete</Button>
            </div>
          )}
        </div>

        {/* ── Generating ── */}
        {(brief.status === "PENDING" || brief.status === "GENERATING") && (
          <Card><CardSection style={{ textAlign: "center", padding: "3.5rem 2rem" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
              <svg className="spinner" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--muted-fg)" strokeWidth="2" strokeLinecap="round">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
            </div>
            <p style={{ fontWeight: 500, marginBottom: "0.375rem" }}>Generating your brand brief…</p>
            <p style={{ fontSize: "0.875rem", color: "var(--muted-fg)" }}>
              AI is running brand audit, competitor analysis, and building strategy. Takes 20–40 seconds.
            </p>
          </CardSection></Card>
        )}

        {/* ── Failed ── */}
        {brief.status === "FAILED" && (
          <Card style={{ border: "1px solid #fca5a5" }}><CardSection>
            <p style={{ fontWeight: 500, color: "#dc2626", marginBottom: "0.25rem" }}>Generation failed</p>
            <p style={{ fontSize: "0.875rem", color: "var(--muted-fg)" }}>{brief.errorMsg ?? "An unexpected error occurred."}</p>
          </CardSection></Card>
        )}

        {/* ── Chat Assistant ── */}
        {chatOpen && o && (
          <Card style={{ marginBottom: "1.5rem", border: "1px solid var(--gold)" }}>
            <CardSection>
              <p style={SL()}>💬 Brief Assistant</p>
              <div style={{ minHeight: "100px", maxHeight: "280px", overflowY: "auto", marginBottom: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {chatMessages.length === 0 && (
                  <p style={{ fontSize: "0.875rem", color: "var(--muted-fg)" }}>
                    Ask anything — refine the tone, explore a different direction, get deeper analysis on any section.
                  </p>
                )}
                {chatMessages.map((m, i) => (
                  <div key={i} style={{
                    padding: "0.75rem 1rem", borderRadius: "0.5rem", fontSize: "0.875rem", lineHeight: 1.7,
                    background: m.role === "user" ? "var(--primary)" : "var(--muted)",
                    color: m.role === "user" ? "var(--primary-fg)" : "var(--foreground)",
                    alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                    maxWidth: "85%", whiteSpace: "pre-wrap",
                  }}>
                    {m.text}
                  </div>
                ))}
                {chatLoading && (
                  <div style={{ padding: "0.75rem 1rem", borderRadius: "0.5rem", background: "var(--muted)", alignSelf: "flex-start" }}>
                    <span className="animate-pulse-soft" style={{ fontSize: "0.875rem", color: "var(--muted-fg)" }}>Thinking…</span>
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: "0.625rem" }}>
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleChat(); } }}
                  placeholder="e.g. Make the tone more playful, suggest a different colour palette…"
                  style={{ flex: 1, padding: "0.5rem 0.75rem", border: "1px solid var(--card-border)", borderRadius: "0.5rem", fontSize: "0.875rem", background: "var(--card)", outline: "none" }}
                />
                <Button size="sm" onClick={handleChat} loading={chatLoading} disabled={!chatInput.trim()}>Send</Button>
              </div>
            </CardSection>
          </Card>
        )}

        {/* ── Full AI Output ── */}
        {o && (
          <div ref={contentRef} className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

            {/* Project Summary */}
            <Section title="Project Summary" dark>
              <p style={{ fontSize: "1rem", lineHeight: 1.85 }}>{o.projectSummary}</p>
            </Section>

            {/* Brand Audit */}
            <Card style={{ border: "2px solid var(--foreground)" }}>
              <CardSection>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
                  <p style={SL()}>Brand Audit</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                    <div style={{ display: "flex", gap: "3px" }}>
                      {Array.from({ length: 10 }, (_, i) => (
                        <div key={i} style={{ width: "16px", height: "6px", borderRadius: "3px", background: i < o.brandAudit.overallScore ? "var(--foreground)" : "var(--muted)" }} />
                      ))}
                    </div>
                    <span style={{ fontSize: "0.8125rem", fontWeight: 700 }}>{o.brandAudit.overallScore}/10</span>
                  </div>
                </div>
                <p style={{ fontSize: "1rem", fontStyle: "italic", color: "var(--muted-fg)", marginBottom: "1.5rem", borderLeft: "3px solid var(--gold)", paddingLeft: "1rem", lineHeight: 1.7 }}>
                  "{o.brandAudit.overallVerdict}"
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                  <div style={{ padding: "1rem", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "0.5rem" }}>
                    <p style={{ ...TL, color: "#15803d" }}>Strengths</p>
                    <ul style={LS}>{o.brandAudit.currentStrengths.map((s, i) => <li key={i} style={{ ...LI, color: "#166534" }}>✓ {s}</li>)}</ul>
                  </div>
                  <div style={{ padding: "1rem", background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: "0.5rem" }}>
                    <p style={{ ...TL, color: "#c2410c" }}>Weaknesses</p>
                    <ul style={LS}>{o.brandAudit.currentWeaknesses.map((w, i) => <li key={i} style={{ ...LI, color: "#9a3412" }}>✗ {w}</li>)}</ul>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                  <div style={{ padding: "1rem", background: "var(--muted)", borderRadius: "0.5rem" }}>
                    <p style={TL}>Visual Identity Critique</p>
                    <p style={{ fontSize: "0.875rem", lineHeight: 1.7 }}>{o.brandAudit.visualIdentityCritique}</p>
                  </div>
                  <div style={{ padding: "1rem", background: "var(--muted)", borderRadius: "0.5rem" }}>
                    <p style={TL}>Packaging / Touchpoint Critique</p>
                    <p style={{ fontSize: "0.875rem", lineHeight: 1.7 }}>{o.brandAudit.packagingCritique}</p>
                  </div>
                </div>
                <div style={{ padding: "1rem", background: "var(--gold-light)", border: "1px solid #e5d4a0", borderRadius: "0.5rem" }}>
                  <p style={{ ...TL, color: "#92400e" }}>Positioning Gap</p>
                  <p style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "#78350f" }}>{o.brandAudit.positioningGap}</p>
                </div>
              </CardSection>
            </Card>

            {/* Brand Opportunity */}
            <Section title="Brand Opportunity" accent>
              <p style={{ fontSize: "1rem", lineHeight: 1.85 }}>{o.brandOpportunityStatement}</p>
            </Section>

            {/* Competitor Intelligence */}
            {o.competitorIntelligence?.length > 0 && (
              <Card>
                <CardSection>
                  <p style={SL()}>Competitor Intelligence</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {o.competitorIntelligence.map((c, i) => {
                      const threatColor = c.threatLevel === "High" ? "#dc2626" : c.threatLevel === "Medium" ? "#f59e0b" : "#22c55e";
                      const threatBg    = c.threatLevel === "High" ? "#fee2e2" : c.threatLevel === "Medium" ? "#fef9c3" : "#dcfce7";
                      const threatFg    = c.threatLevel === "High" ? "#dc2626" : c.threatLevel === "Medium" ? "#854d0e" : "#15803d";
                      return (
                        <div key={i} style={{ padding: "1rem 1.25rem", background: "var(--muted)", borderRadius: "0.625rem", borderLeft: `3px solid ${threatColor}` }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                            <p style={{ fontWeight: 600, fontSize: "0.9375rem" }}>{c.name}</p>
                            <span style={{ fontSize: "0.7rem", fontWeight: 600, padding: "2px 8px", borderRadius: "9999px", background: threatBg, color: threatFg }}>
                              {c.threatLevel} Threat
                            </span>
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                            <div><p style={TL}>What they do well</p><p style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>{c.whatTheyDoWell}</p></div>
                            <div><p style={TL}>Where they fail</p><p style={{ fontSize: "0.8125rem", lineHeight: 1.6, color: "#dc2626" }}>{c.whereTheyFail}</p></div>
                            <div><p style={TL}>Visual weakness</p><p style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>{c.visualWeakness}</p></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {o.marketWhiteSpace && (
                    <div style={{ marginTop: "1rem", padding: "1rem", background: "var(--primary)", borderRadius: "0.5rem" }}>
                      <p style={SL("var(--gold)")}>Market White Space</p>
                      <p style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "var(--primary-fg)" }}>{o.marketWhiteSpace}</p>
                    </div>
                  )}
                </CardSection>
              </Card>
            )}

            {/* Target Persona */}
            <Card>
              <CardSection>
                <p style={SL()}>Target Persona</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "0.375rem" }}>{o.targetPersona.name}</p>
                    <p style={{ fontSize: "0.875rem", color: "var(--muted-fg)", lineHeight: 1.7 }}>{o.targetPersona.description}</p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <div>
                      <p style={TL}>Goals</p>
                      <ul style={LS}>{o.targetPersona.goals.map((g, i) => <li key={i} style={LI}>{g}</li>)}</ul>
                    </div>
                    <div>
                      <p style={TL}>Pain Points</p>
                      <ul style={LS}>{o.targetPersona.painPoints.map((p, i) => <li key={i} style={LI}>{p}</li>)}</ul>
                    </div>
                  </div>
                </div>
              </CardSection>
            </Card>

            {/* Moodboard */}
            {o.moodboard && (
              <Card>
                <CardSection>
                  <p style={SL()}>Moodboard</p>
                  {/* Colour palette */}
                  <div style={{ marginBottom: "1.25rem" }}>
                    <p style={TL}>Colour Palette</p>
                    <div style={{ display: "flex", gap: "0.625rem", margin: "0.625rem 0" }}>
                      {o.moodboard.colorPalette.map((c, i) => (
                        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                          <div style={{ height: "52px", borderRadius: "0.5rem", background: c.hex, border: "1px solid rgba(0,0,0,0.08)" }} />
                          <p style={{ fontSize: "0.7rem", fontWeight: 600 }}>{c.name}</p>
                          <p style={{ fontSize: "0.65rem", color: "var(--muted-fg)", fontFamily: "monospace" }}>{c.hex}</p>
                          <p style={{ fontSize: "0.65rem", color: "var(--muted-fg)" }}>{c.role}</p>
                        </div>
                      ))}
                    </div>
                    <p style={{ fontSize: "0.8125rem", color: "var(--muted-fg)", fontStyle: "italic" }}>{o.moodboard.colorMood}</p>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                    {/* Typography */}
                    <div style={{ padding: "1rem", background: "var(--muted)", borderRadius: "0.5rem" }}>
                      <p style={TL}>Typography Direction</p>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "0.5rem" }}>
                        <div>
                          <p style={{ fontSize: "0.65rem", color: "var(--muted-fg)", marginBottom: "0.2rem" }}>HEADING</p>
                          <p style={{ fontSize: "1.125rem", fontWeight: 700 }}>{o.moodboard.typography.heading.font}</p>
                          <p style={{ fontSize: "0.75rem", color: "var(--muted-fg)", lineHeight: 1.5 }}>{o.moodboard.typography.heading.reason}</p>
                        </div>
                        <div style={{ height: "0.5px", background: "var(--card-border)" }} />
                        <div>
                          <p style={{ fontSize: "0.65rem", color: "var(--muted-fg)", marginBottom: "0.2rem" }}>BODY</p>
                          <p style={{ fontSize: "0.9375rem" }}>{o.moodboard.typography.body.font}</p>
                          <p style={{ fontSize: "0.75rem", color: "var(--muted-fg)", lineHeight: 1.5 }}>{o.moodboard.typography.body.reason}</p>
                        </div>
                      </div>
                    </div>
                    {/* Tone keywords */}
                    <div style={{ padding: "1rem", background: "var(--muted)", borderRadius: "0.5rem" }}>
                      <p style={TL}>Tone Keywords</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.5rem" }}>
                        {o.moodboard.toneKeywords.map((k, i) => (
                          <span key={i} style={{ padding: "0.3rem 0.875rem", background: "var(--card)", border: "1px solid var(--card-border)", borderRadius: "9999px", fontSize: "0.8125rem", fontWeight: 500 }}>{k}</span>
                        ))}
                      </div>
                      <div style={{ marginTop: "1rem" }}>
                        <p style={TL}>Image Style</p>
                        <p style={{ fontSize: "0.8125rem", lineHeight: 1.6, color: "var(--muted-fg)", marginTop: "0.375rem" }}>{o.moodboard.imageStyle}</p>
                      </div>
                    </div>
                  </div>
                  {/* Visual references */}
                  <p style={TL}>Visual References</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.5rem" }}>
                    {o.moodboard.uiReferences.map((r, i) => (
                      <div key={i} style={{ display: "flex", gap: "0.75rem", padding: "0.625rem 0.875rem", background: "var(--muted)", borderRadius: "0.5rem" }}>
                        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--gold)", minWidth: "24px" }}>0{i+1}</span>
                        <p style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>{r}</p>
                      </div>
                    ))}
                  </div>
                </CardSection>
              </Card>
            )}

            {/* Brand Voice */}
            {o.brandVoice && (
              <Card>
                <CardSection>
                  <p style={SL()}>Brand Voice</p>
                  <p style={{ fontSize: "0.9375rem", lineHeight: 1.75, marginBottom: "1.25rem" }}>{o.brandVoice.description}</p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
                    <div style={{ padding: "1rem", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "0.5rem" }}>
                      <p style={{ ...TL, color: "#15803d" }}>Words to Use</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginTop: "0.5rem" }}>
                        {o.brandVoice.wordsToUse.map((w, i) => <span key={i} style={{ padding: "2px 10px", background: "#dcfce7", borderRadius: "9999px", fontSize: "0.8125rem", color: "#166534", fontWeight: 500 }}>{w}</span>)}
                      </div>
                    </div>
                    <div style={{ padding: "1rem", background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: "0.5rem" }}>
                      <p style={{ ...TL, color: "#c2410c" }}>Words to Avoid</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginTop: "0.5rem" }}>
                        {o.brandVoice.wordsToAvoid.map((w, i) => <span key={i} style={{ padding: "2px 10px", background: "#fee2e2", borderRadius: "9999px", fontSize: "0.8125rem", color: "#9a3412", fontWeight: 500 }}>{w}</span>)}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginBottom: "1rem" }}>
                    <p style={TL}>Sample Taglines</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.5rem" }}>
                      {o.brandVoice.sampleTaglines.map((t, i) => (
                        <p key={i} style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.125rem", padding: "0.625rem 1rem", background: "var(--muted)", borderRadius: "0.5rem" }}>
                          "{t}"
                        </p>
                      ))}
                    </div>
                  </div>
                  <div style={{ padding: "1rem", background: "var(--primary)", borderRadius: "0.5rem" }}>
                    <p style={SL("var(--gold)")}>Sample Packaging Copy</p>
                    <p style={{ fontSize: "0.9rem", lineHeight: 1.8, color: "var(--primary-fg)", fontStyle: "italic" }}>
                      {o.brandVoice.samplePackagingCopy}
                    </p>
                  </div>
                </CardSection>
              </Card>
            )}

            {/* Design Direction */}
            <Card>
              <CardSection>
                <p style={SL()}>Design Direction</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
                  <div style={{ padding: "1rem", background: "var(--muted)", borderRadius: "0.5rem" }}>
                    <p style={TL}>Tone</p>
                    <p style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>{o.designDirection.tone}</p>
                  </div>
                  <div style={{ padding: "1rem", background: "var(--muted)", borderRadius: "0.5rem" }}>
                    <p style={TL}>Visual Style</p>
                    <p style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>{o.designDirection.visualStyle}</p>
                  </div>
                </div>
                <p style={TL}>Principles</p>
                <ul style={{ ...LS, marginTop: "0.5rem" }}>
                  {o.designDirection.principles.map((p, i) => <li key={i} style={LI}>{p}</li>)}
                </ul>
              </CardSection>
            </Card>

            {/* Scope + Deliverables */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
              <Card><CardSection>
                <p style={SL()}>Scope of Work</p>
                <ul style={LS}>{o.scopeOfWork.map((s, i) => <li key={i} style={LI}>{s}</li>)}</ul>
              </CardSection></Card>
              <Card><CardSection>
                <p style={SL()}>Deliverables</p>
                <ul style={LS}>{o.deliverables.map((d, i) => <li key={i} style={LI}>{d}</li>)}</ul>
              </CardSection></Card>
            </div>

            {/* Timeline */}
            {o.projectTimeline?.length > 0 && (
              <Card>
                <CardSection>
                  <p style={SL()}>Project Timeline</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {o.projectTimeline.map((ph, i) => (
                      <div key={i} style={{ display: "flex", gap: "1.25rem", padding: "1rem", background: "var(--muted)", borderRadius: "0.625rem" }}>
                        <div style={{ minWidth: "90px", flexShrink: 0 }}>
                          <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--gold)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Phase {i+1}</p>
                          <p style={{ fontSize: "0.8rem", fontWeight: 600, marginTop: "0.2rem" }}>{ph.duration}</p>
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.375rem" }}>{ph.phase}</p>
                          <ul style={{ ...LS, gap: "0.25rem" }}>
                            {ph.activities.map((a, j) => <li key={j} style={{ ...LI, fontSize: "0.8125rem", color: "var(--muted-fg)" }}>→ {a}</li>)}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardSection>
              </Card>
            )}

            {/* Risks */}
            <Card>
              <CardSection>
                <p style={SL()}>Risks & Constraints</p>
                <ul style={LS}>
                  {o.risksAndConstraints.map((r, i) => <li key={i} style={{ ...LI, color: "#92400e" }}>⚠ {r}</li>)}
                </ul>
              </CardSection>
            </Card>

            {/* Next Steps */}
            <Card>
              <CardSection>
                <p style={SL()}>Next Steps</p>
                <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                  {o.nextSteps.map((s, i) => (
                    <li key={i} style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                      <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.25rem", color: "var(--gold)", lineHeight: 1, minWidth: "24px" }}>{i+1}</span>
                      <p style={{ fontSize: "0.875rem", lineHeight: 1.65, paddingTop: "0.2rem" }}>{s}</p>
                    </li>
                  ))}
                </ol>
              </CardSection>
            </Card>

            {/* Assumptions */}
            {o.assumptions?.filter(a => a.trim()).length > 0 && (
              <div style={{ padding: "1rem 1.25rem", background: "var(--gold-light)", border: "1px solid #e5d4a0", borderRadius: "0.75rem" }}>
                <p style={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.625rem" }}>
                  Assumptions Made
                </p>
                <ul style={LS}>
                  {o.assumptions.filter(a => a.trim()).map((a, i) => (
                    <li key={i} style={{ ...LI, fontSize: "0.8125rem", color: "#78350f" }}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        )}
      </main>
    </div>
  );
}
