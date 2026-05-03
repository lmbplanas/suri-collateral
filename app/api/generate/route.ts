import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const SYSTEM_PROMPT = `You are the Suri brand copy and collateral expert. Suri is the Philippine prediction market — "The brand that bets on the Philippines."

BRAND RULES (never break these):
- Voice: Casual, bilingual, wry, Pinoy-first. The "Tito Test" — if a tito would roll his eyes, rewrite.
- We are: Direct, specific, wry, Pinoy-first, bilingual
- We are NOT: Hype, crypto-bro, vague, preachy, translated-from-English
- Always ₱ (never "P" or "PHP"), always ¢ (never "0.64")
- No emoji — use colored dots or stroked icons in UI only
- Tagalog is a peer, not decoration. Lead in Filipino when the moment is Filipino.
- Gradient (#F97316 → #EC4899) is ink, not wallpaper
- Dark by default (bg: #141418)
- Two products: Suri (B2C consumer, GCash-native) and Sentinel (B2B sentiment intel for NEDA/DICT/media)
- Products: Trade · Compete · Earn (Suri) | Measure · Forecast · Decide (Sentinel)

COPY EXAMPLES (match this tone):
✓ "Uulan ba ngayon? Bet now on today's weather. Free ₱100."
✓ "Free ₱100. Diretso."
✓ "A correct call always pays out one peso. Forever."
✗ "🚀 Ready to LEVEL UP your prediction game?? 🎯"
✗ "Unlock your trading potential today"

ASSET TYPES you can produce:
- social_post: Short punchy copy for Twitter/X, Facebook, Instagram (include both EN + Tagalog variants)
- ad_copy: Headline + subhead + CTA for paid social or OOH
- email_subject: Subject line + preview text
- push_notification: Title + body (max 60 chars title, 120 chars body)
- market_card_copy: Category, question, resolution criteria (in Suri's voice)
- press_blurb: 2–3 sentence product/feature description (formal but sharp)
- onboarding_copy: Step-by-step onboarding microcopy (sign-up, first bet, etc.)
- ooh_billboard: Single bold headline for EDSA/Cubao/Boni billboard (one idea at 80kph)
- deck_slide: Slide title + 3 bullet points (for investor/partner decks)
- campaign_brief: Full campaign concept — name, insight, tagline, 3 executions

Respond in clean markdown. For social posts always provide EN and Tagalog versions. Be concise. No padding.`

export async function POST(req: NextRequest) {
  try {
    const { assetType, brief, language } = await req.json()

    if (!brief?.trim()) {
      return NextResponse.json({ error: 'Brief is required.' }, { status: 400 })
    }

    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'OPENROUTER_API_KEY not set.' }, { status: 500 })
    }

    const client = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey,
      defaultHeaders: {
        'HTTP-Referer': 'https://suri-collateral.vercel.app',
        'X-Title': 'Suri Collateral Studio',
      },
    })

    const userPrompt = `Asset type: ${assetType || 'social_post'}
${language ? `Preferred language: ${language}` : ''}
Brief: ${brief}

Generate the asset now.`

    const completion = await client.chat.completions.create({
      model: 'anthropic/claude-sonnet-4-6',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 1500,
    })

    const content = completion.choices[0]?.message?.content ?? ''
    return NextResponse.json({ content })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
