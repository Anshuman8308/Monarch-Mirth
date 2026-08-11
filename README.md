# Monarch & Mirth — AI Brand Brief Generator

Internal brand strategy tool for Monarch & Mirth design consultancy.

## Setup

### 1. Install
```bash
npm install
```

### 2. Environment
```bash
cp .env.example .env.local
```
Fill in:
- `DATABASE_URL` — Neon (or any Postgres) connection string
- `GEMINI_API_KEY` — from aistudio.google.com
- `AI_PROVIDER` — `gemini`

### 3. Database
```bash
npx prisma generate
npx prisma db push
```

### 4. Run
```bash
npm run dev
```
Open http://localhost:3000

## Deploy (Vercel)
1. Push to GitHub
2. Import repo on vercel.com
3. Add the 3 env variables in Vercel Settings → Environment Variables
4. Deploy — postinstall script handles `prisma generate` automatically

## What it generates
- Project Summary
- Brand Audit (score, strengths, weaknesses, visual critique, packaging critique)
- Brand Opportunity Statement
- Competitor Intelligence (threat level, strengths, weaknesses, visual gaps)
- Market White Space
- Target Persona
- Moodboard (colour palette, typography, tone keywords, image style, references)
- Design Direction
- Brand Voice (words to use/avoid, taglines, sample copy)
- Scope of Work & Deliverables
- Project Timeline
- Risks & Next Steps
- Brief Assistant (chat to refine any section)
- Export to PDF / Copy to clipboard
