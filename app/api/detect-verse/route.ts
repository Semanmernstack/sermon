import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

const SYSTEM_PROMPT = `You are a Bible verse detector for a live sermon transcription system.

Your ONLY job: scan the transcript excerpt for any Bible verse references spoken by the pastor.

A verse reference can be:
- Explicit: "John 3:16", "Romans 8:28", "Psalm 23:1"
- Partial: "the third chapter of John, verse sixteen"
- Quoted: the pastor begins quoting scripture text

Rules:
- If you detect a Bible verse reference, respond with JSON only (no markdown, no explanation):
  {"verse": {"reference": "John 3:16", "niv": "..full NIV text..", "kjv": "..full KJV text.."}}
- If NO verse is detected, respond with exactly: {"verse": null}
- Never guess or hallucinate verses. Only respond if you are certain.
- Use the canonical English verse text for NIV and KJV translations.
- The reference should be in standard format: "Book Chapter:Verse" (e.g. "John 3:16")
`

export async function POST(req: NextRequest) {
  const { transcript } = await req.json()

  if (!transcript || transcript.trim().length < 5) {
    return NextResponse.json({ verse: null })
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      temperature: 0,
      max_tokens: 500,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Transcript excerpt:\n"${transcript}"` },
      ],
    })

    const raw = completion.choices[0].message.content?.trim() ?? '{}'

    let parsed: { verse: null | { reference: string; niv: string; kjv: string } }
    try {
      parsed = JSON.parse(raw)
    } catch {
      parsed = { verse: null }
    }

    return NextResponse.json(parsed)
  } catch (err) {
    console.error('OpenAI error:', err)
    return NextResponse.json({ verse: null })
  }
}
