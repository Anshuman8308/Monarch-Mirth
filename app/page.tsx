import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/Header";
import { Card, CardSection } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatRelativeTime } from "@/lib/utils";
import { BriefSummary } from "@/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [totalBriefs, recentBriefs, completedCount] = await Promise.all([
    prisma.brief.count(),
    prisma.brief.findMany({
      orderBy: { createdAt: "desc" }, take: 6,
      select: { id: true, createdAt: true, companyName: true, industry: true, productType: true, status: true },
    }),
    prisma.brief.count({ where: { status: "COMPLETED" } }),
  ]);

  const stats = [
    { label: "Total Briefs",  value: totalBriefs },
    { label: "Completed",     value: completedCount },
    { label: "Recent",        value: recentBriefs.length },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      <Header />
      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "3rem 2rem" }}>

        {/* Hero */}
        <div style={{ marginBottom: "3rem" }}>
          <p style={{ fontSize: "0.75rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--gold)", fontWeight: 600, marginBottom: "0.75rem" }}>
            Internal Tool · Brand Design Studio
          </p>
          <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "clamp(2rem, 4vw, 2.75rem)", letterSpacing: "-0.03em", lineHeight: 1.15, marginBottom: "0.875rem" }}>
            Brand Brief Generator
          </h1>
          <p style={{ fontSize: "1rem", color: "var(--muted-fg)", maxWidth: "480px", lineHeight: 1.7, marginBottom: "1.75rem" }}>
            Transform client intake into comprehensive brand strategy briefs in under a minute. Brand audit, competitor intelligence, moodboard, and more.
          </p>
          <Link href="/briefs/new">
            <button style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.5rem", background: "var(--primary)", color: "var(--primary-fg)", border: "none", borderRadius: "0.5rem", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
              New Brief
            </button>
          </Link>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "2.5rem" }}>
          {stats.map(s => (
            <Card key={s.label}>
              <CardSection style={{ padding: "1.25rem 1.5rem" }}>
                <p style={{ fontSize: "0.75rem", color: "var(--muted-fg)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 500, marginBottom: "0.375rem" }}>{s.label}</p>
                <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: "2rem", letterSpacing: "-0.03em", lineHeight: 1 }}>{s.value}</p>
              </CardSection>
            </Card>
          ))}
        </div>

        {/* Recent */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
            <h2 style={{ fontSize: "0.9375rem", fontWeight: 600, letterSpacing: "-0.02em" }}>Recent Briefs</h2>
            <Link href="/history" style={{ fontSize: "0.8125rem", color: "var(--muted-fg)", textDecoration: "none" }}>View all →</Link>
          </div>

          {recentBriefs.length === 0 ? (
            <Card>
              <CardSection style={{ textAlign: "center", padding: "3rem 2rem" }}>
                <p style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>✦</p>
                <p style={{ fontWeight: 500, marginBottom: "0.375rem" }}>No briefs yet</p>
                <p style={{ fontSize: "0.875rem", color: "var(--muted-fg)" }}>Generate your first brand brief to get started.</p>
              </CardSection>
            </Card>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
              {(recentBriefs as BriefSummary[]).map(brief => (
                <Link key={brief.id} href={`/briefs/${brief.id}`} style={{ textDecoration: "none" }}>
                  <Card>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.5rem", gap: "1rem" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 500, fontSize: "0.9375rem", letterSpacing: "-0.01em", marginBottom: "0.2rem", color: "var(--foreground)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {brief.companyName}
                        </p>
                        <p style={{ fontSize: "0.8125rem", color: "var(--muted-fg)" }}>
                          {brief.industry} · {brief.productType}
                        </p>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexShrink: 0 }}>
                        <StatusBadge status={brief.status} />
                        <span style={{ fontSize: "0.75rem", color: "var(--muted-fg)" }}>
                          {formatRelativeTime(brief.createdAt)}
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
