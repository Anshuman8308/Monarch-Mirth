"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Card, CardSection } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Input } from "@/components/ui/Form";
import { BriefSummary } from "@/types";
import { formatDate } from "@/lib/utils";

const INDUSTRIES = [
  "Food & Beverage","Fashion & Lifestyle","Technology","Finance & Fintech",
  "Healthcare","Retail & E-commerce","Education","Real Estate",
  "Media & Entertainment","Non-Profit","Professional Services","Other",
];

export default function HistoryPage() {
  const [briefs,          setBriefs]          = useState<BriefSummary[]>([]);
  const [allBriefs,       setAllBriefs]       = useState<BriefSummary[]>([]);
  const [loading,         setLoading]         = useState(true);
  const [search,          setSearch]          = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeIndustry,  setActiveIndustry]  = useState("All");

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Fetch all for counts (runs once)
  useEffect(() => {
    fetch("/api/briefs")
      .then(r => r.json())
      .then(setAllBriefs)
      .catch(() => {});
  }, []);

  // Fetch filtered
  const fetchBriefs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (debouncedSearch)                params.set("search",   debouncedSearch);
    if (activeIndustry !== "All")       params.set("industry", activeIndustry);
    const res = await fetch(`/api/briefs?${params}`);
    if (res.ok) setBriefs(await res.json());
    setLoading(false);
  }, [debouncedSearch, activeIndustry]);

  useEffect(() => { fetchBriefs(); }, [fetchBriefs]);

  const countFor = (ind: string) =>
    ind === "All" ? allBriefs.length : allBriefs.filter(b => b.industry === ind).length;

  const isFiltered = activeIndustry !== "All" || !!debouncedSearch;

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      <Header />
      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "3rem 2rem" }}>

        {/* Heading */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "2rem", letterSpacing: "-0.03em", lineHeight: 1.2 }}>
              Brief History
            </h1>
            <p style={{ color: "var(--muted-fg)", fontSize: "0.9rem", marginTop: "0.375rem" }}>
              Browse by industry or search across all briefs.
            </p>
          </div>
          <Link href="/briefs/new">
            <button style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1.125rem", background: "var(--primary)", color: "var(--primary-fg)", border: "none", borderRadius: "0.5rem", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
              New Brief
            </button>
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: "1.75rem", alignItems: "start" }}>

          {/* Sidebar */}
          <div style={{ position: "sticky", top: "80px" }}>
            <Card>
              <CardSection style={{ padding: "1rem" }}>
                <p style={{ fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.75rem" }}>
                  Industry
                </p>

                {/* All */}
                <button
                  onClick={() => setActiveIndustry("All")}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "0.5rem 0.75rem", borderRadius: "0.4rem", border: "none", cursor: "pointer",
                    background: activeIndustry === "All" ? "var(--primary)" : "transparent",
                    color: activeIndustry === "All" ? "var(--primary-fg)" : "var(--foreground)",
                    fontSize: "0.8125rem", fontWeight: activeIndustry === "All" ? 600 : 400,
                    marginBottom: "0.25rem", transition: "all 0.15s ease",
                  }}
                >
                  <span>All briefs</span>
                  <span style={{
                    fontSize: "0.7rem", fontWeight: 600, padding: "1px 7px", borderRadius: "9999px",
                    background: activeIndustry === "All" ? "rgba(255,255,255,0.2)" : "var(--muted)",
                    color: activeIndustry === "All" ? "var(--primary-fg)" : "var(--muted-fg)",
                  }}>
                    {countFor("All")}
                  </span>
                </button>

                <div style={{ height: "0.5px", background: "var(--card-border)", margin: "0.625rem 0" }} />

                <div style={{ display: "flex", flexDirection: "column", gap: "0.125rem" }}>
                  {INDUSTRIES.map(ind => {
                    const count  = countFor(ind);
                    const active = activeIndustry === ind;
                    return (
                      <button
                        key={ind}
                        onClick={() => setActiveIndustry(active ? "All" : ind)}
                        style={{
                          width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "0.45rem 0.75rem", borderRadius: "0.4rem", border: "none", cursor: "pointer",
                          background: active ? "var(--primary)" : "transparent",
                          color: active ? "var(--primary-fg)" : count === 0 ? "var(--muted-fg)" : "var(--foreground)",
                          fontSize: "0.8125rem", fontWeight: active ? 600 : 400,
                          transition: "all 0.15s ease", opacity: count === 0 ? 0.45 : 1,
                        }}
                      >
                        <span style={{ textAlign: "left", lineHeight: 1.4 }}>{ind}</span>
                        {count > 0 && (
                          <span style={{
                            fontSize: "0.7rem", fontWeight: 600, flexShrink: 0, marginLeft: "0.5rem",
                            padding: "1px 7px", borderRadius: "9999px",
                            background: active ? "rgba(255,255,255,0.2)" : "var(--muted)",
                            color: active ? "var(--primary-fg)" : "var(--muted-fg)",
                          }}>
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardSection>
            </Card>
          </div>

          {/* Main content */}
          <div>
            {/* Search */}
            <div style={{ marginBottom: "1.25rem" }}>
              <Input
                placeholder="Search by company name, product, or industry…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {/* Active filter pill */}
            {activeIndustry !== "All" && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <span style={{ fontSize: "0.8125rem", color: "var(--muted-fg)" }}>Showing:</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", background: "var(--primary)", color: "var(--primary-fg)", borderRadius: "9999px", fontSize: "0.8125rem", fontWeight: 500 }}>
                  {activeIndustry}
                  <button
                    onClick={() => setActiveIndustry("All")}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0, display: "flex", alignItems: "center", opacity: 0.7 }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                  </button>
                </span>
              </div>
            )}

            {/* Results */}
            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                {[1,2,3,4].map(i => (
                  <div key={i} className="animate-pulse-soft" style={{ height: "72px", background: "var(--muted)", borderRadius: "0.75rem" }} />
                ))}
              </div>
            ) : briefs.length === 0 ? (
              <Card>
                <CardSection style={{ textAlign: "center", padding: "3.5rem 2rem" }}>
                  <p style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>✦</p>
                  <p style={{ fontWeight: 500, marginBottom: "0.375rem" }}>
                    {isFiltered ? "No briefs match your filters" : "No briefs yet"}
                  </p>
                  <p style={{ fontSize: "0.875rem", color: "var(--muted-fg)", marginBottom: "1.25rem" }}>
                    {isFiltered ? "Try a different industry or clear your search." : "Generate your first brand brief to get started."}
                  </p>
                  {isFiltered ? (
                    <button
                      onClick={() => { setActiveIndustry("All"); setSearch(""); }}
                      style={{ padding: "0.5rem 1.25rem", background: "var(--muted)", color: "var(--foreground)", border: "none", borderRadius: "0.5rem", fontSize: "0.875rem", cursor: "pointer" }}
                    >
                      Clear filters
                    </button>
                  ) : (
                    <Link href="/briefs/new">
                      <button style={{ padding: "0.5rem 1.25rem", background: "var(--primary)", color: "var(--primary-fg)", border: "none", borderRadius: "0.5rem", fontSize: "0.875rem", cursor: "pointer" }}>
                        New Brief
                      </button>
                    </Link>
                  )}
                </CardSection>
              </Card>
            ) : (
              <>
                <p style={{ fontSize: "0.8125rem", color: "var(--muted-fg)", marginBottom: "0.875rem" }}>
                  {briefs.length} brief{briefs.length !== 1 ? "s" : ""}{activeIndustry !== "All" ? ` in ${activeIndustry}` : ""}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {briefs.map(brief => (
                    <Link key={brief.id} href={`/briefs/${brief.id}`} style={{ textDecoration: "none" }}>
                      <Card>
                        <div
                          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.5rem", gap: "1rem" }}
                          onMouseEnter={e => { (e.currentTarget.parentElement as HTMLElement).style.boxShadow = "var(--shadow-md)"; }}
                          onMouseLeave={e => { (e.currentTarget.parentElement as HTMLElement).style.boxShadow = "var(--shadow-sm)"; }}
                        >
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontWeight: 500, fontSize: "0.9375rem", letterSpacing: "-0.01em", marginBottom: "0.2rem", color: "var(--foreground)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {brief.companyName}
                            </p>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                              <span style={{ fontSize: "0.75rem", background: "var(--muted)", color: "var(--muted-fg)", padding: "2px 8px", borderRadius: "9999px", fontWeight: 500 }}>
                                {brief.industry}
                              </span>
                              <span style={{ fontSize: "0.8125rem", color: "var(--muted-fg)" }}>{brief.productType}</span>
                            </div>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexShrink: 0 }}>
                            <StatusBadge status={brief.status} />
                            <span style={{ fontSize: "0.75rem", color: "var(--muted-fg)", minWidth: "80px", textAlign: "right" }}>
                              {formatDate(brief.createdAt)}
                            </span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--muted-fg)" strokeWidth="2" strokeLinecap="round"><path d="m9 18 6-6-6-6"/></svg>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
