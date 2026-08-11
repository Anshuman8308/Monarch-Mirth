"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Card, CardSection } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea, Select } from "@/components/ui/Form";
import { BriefFormInput } from "@/types";

const INDUSTRIES = [
  "Technology","Finance & Fintech","Healthcare","Retail & E-commerce",
  "Education","Real Estate","Food & Beverage","Fashion & Lifestyle",
  "Media & Entertainment","Non-Profit","Professional Services","Other",
];

const TIMELINES = [
  "1–2 weeks","3–4 weeks","1–2 months","3–6 months","6–12 months","Ongoing",
];

type Errors = Partial<Record<keyof BriefFormInput, string>>;

const empty: BriefFormInput = {
  companyName: "", industry: "", productType: "", targetAudience: "",
  competitors: "", budget: "", timeline: "", deliverables: "", constraints: "", extraNotes: "",
};

export default function NewBriefPage() {
  const router = useRouter();
  const [form, setForm]           = useState<BriefFormInput>(empty);
  const [errors, setErrors]       = useState<Errors>({});
  const [loading, setLoading]     = useState(false);
  const [globalErr, setGlobalErr] = useState("");

  const set = (key: keyof BriefFormInput) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm(f => ({ ...f, [key]: e.target.value }));
      if (errors[key]) setErrors(er => ({ ...er, [key]: "" }));
    };

  function validate(): boolean {
    const next: Errors = {};
    if (!form.companyName.trim())    next.companyName    = "Required.";
    if (!form.industry.trim())       next.industry       = "Required.";
    if (!form.productType.trim())    next.productType    = "Required.";
    if (!form.targetAudience.trim()) next.targetAudience = "Required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setGlobalErr("");
    try {
      // 1. Create brief record
      const createRes = await fetch("/api/briefs", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!createRes.ok) {
        const err = await createRes.json();
        throw new Error(err.error?.formErrors?.[0] ?? "Failed to save brief.");
      }
      const brief = await createRes.json();

      // 2. Trigger AI generation
      const genRes = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ briefId: brief.id }),
      });
      if (!genRes.ok) {
        const err = await genRes.json();
        throw new Error(err.error ?? "AI generation failed.");
      }

      router.push(`/briefs/${brief.id}`);
    } catch (err) {
      setGlobalErr(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  const SLabel = ({ text }: { text: string }) => (
    <p style={{ fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1.25rem" }}>
      {text}
    </p>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      <Header />
      <main style={{ maxWidth: "760px", margin: "0 auto", padding: "3rem 2rem" }}>
        <div style={{ marginBottom: "2.5rem" }}>
          <p style={{ fontSize: "0.75rem", color: "var(--muted-fg)", marginBottom: "0.5rem" }}>
            <a href="/" style={{ color: "inherit", textDecoration: "none" }}>Dashboard</a>
            <span style={{ margin: "0 0.5rem" }}>·</span>New Brief
          </p>
          <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "2rem", letterSpacing: "-0.03em", lineHeight: 1.2 }}>
            New Brand Brief
          </h1>
          <p style={{ marginTop: "0.5rem", color: "var(--muted-fg)", fontSize: "0.9rem" }}>
            Fill in what you know — AI will make labelled assumptions for anything left blank.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* 01 Client */}
          <Card style={{ marginBottom: "1.25rem" }}>
            <CardSection>
              <SLabel text="01 · Client Overview" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
                <Field label="Company Name" required error={errors.companyName}>
                  <Input placeholder="e.g. Roastery Co." value={form.companyName} onChange={set("companyName")} />
                </Field>
                <Field label="Industry" required error={errors.industry}>
                  <Select value={form.industry} onChange={set("industry")}>
                    <option value="">Select industry</option>
                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                  </Select>
                </Field>
              </div>
              <div style={{ marginTop: "1.25rem" }}>
                <Field label="Product / Service Type" required error={errors.productType}
                  hint="What is being designed? e.g. Brand identity, packaging, campaign, logo">
                  <Input placeholder="e.g. Specialty coffee brand — logo, packaging & brand guidelines" value={form.productType} onChange={set("productType")} />
                </Field>
              </div>
            </CardSection>
          </Card>

          {/* 02 Audience */}
          <Card style={{ marginBottom: "1.25rem" }}>
            <CardSection>
              <SLabel text="02 · Audience & Competitors" />
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <Field label="Target Audience" required error={errors.targetAudience}
                  hint="Who is the end consumer? Age, lifestyle, values, behaviour.">
                  <Textarea placeholder="e.g. Urban professionals aged 25-40 who treat coffee as a daily ritual, value craft and aesthetics" value={form.targetAudience} onChange={set("targetAudience")} style={{ minHeight: "80px" }} />
                </Field>
                <Field label="Competitors" hint="List key competitors, comma-separated.">
                  <Textarea placeholder="e.g. Blue Tokai, Third Wave Coffee, Starbucks" value={form.competitors} onChange={set("competitors")} style={{ minHeight: "72px" }} />
                </Field>
              </div>
            </CardSection>
          </Card>

          {/* 03 Scope */}
          <Card style={{ marginBottom: "1.25rem" }}>
            <CardSection>
              <SLabel text="03 · Scope & Logistics" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem", marginBottom: "1.25rem" }}>
                <Field label="Budget" hint="Type a range in ₹ or write 'To be discussed'.">
                  <Input placeholder="e.g. 2,00,000–5,00,000 or To be discussed" value={form.budget} onChange={set("budget")} />
                </Field>
                <Field label="Timeline">
                  <Select value={form.timeline} onChange={set("timeline")}>
                    <option value="">Select timeline</option>
                    {TIMELINES.map(t => <option key={t} value={t}>{t}</option>)}
                  </Select>
                </Field>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <Field label="Deliverables" hint="What should the client walk away with?">
                  <Textarea placeholder="e.g. Logo, brand guidelines, packaging design for 4 SKUs, stationery suite" value={form.deliverables} onChange={set("deliverables")} style={{ minHeight: "72px" }} />
                </Field>
                <Field label="Constraints" hint="Material limits, brand restrictions, print requirements, etc.">
                  <Textarea placeholder="e.g. Must work on kraft paper, no neon colors, should feel premium but not intimidating" value={form.constraints} onChange={set("constraints")} style={{ minHeight: "72px" }} />
                </Field>
              </div>
            </CardSection>
          </Card>

          {/* 04 Notes */}
          <Card style={{ marginBottom: "2rem" }}>
            <CardSection>
              <SLabel text="04 · Additional Notes" />
              <Field label="Extra Notes" hint="Tone references, inspiration, client personality, internal goals.">
                <Textarea placeholder="e.g. Inspired by Japanese minimalism meets Indian warmth. Client loves Aesop but wants it to feel local." value={form.extraNotes} onChange={set("extraNotes")} style={{ minHeight: "96px" }} />
              </Field>
            </CardSection>
          </Card>

          {globalErr && (
            <div style={{ padding: "0.875rem 1rem", borderRadius: "0.5rem", background: "#fee2e2", border: "1px solid #fca5a5", color: "#dc2626", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
              {globalErr}
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "0.75rem" }}>
            <a href="/" style={{ padding: "0.5rem 1rem", fontSize: "0.875rem", color: "var(--muted-fg)", textDecoration: "none" }}>Cancel</a>
            <Button type="submit" loading={loading} size="lg">
              {loading ? "Generating brief…" : "Generate Brief"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
