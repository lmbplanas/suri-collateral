# Suri Collateral Studio

On-brand marketing asset generator for [Suri](https://suri.ph) — the Philippine prediction market.

## What it does

Generates brand-compliant copy and marketing assets:
- Social posts (EN + Tagalog)
- OOH/billboard headlines
- Ad copy (headline + subhead + CTA)
- Push notifications
- Email subjects
- Market card copy
- Onboarding microcopy
- Press blurbs
- Deck slides
- Full campaign briefs

## Stack

- Next.js 14 (App Router)
- OpenRouter (Claude Sonnet backend)
- Zero dependencies besides `openai` SDK

## Deploy to Vercel

1. Push to GitHub
2. Import repo in Vercel
3. Set env var: `OPENROUTER_API_KEY=sk-or-...`
4. Deploy

## Local dev

```bash
cp .env.example .env.local
# add your OPENROUTER_API_KEY
npm install
npm run dev
```
