import { NextResponse } from 'next/server'
import { setVerse } from '@/lib/verseStore'

export async function POST(req: Request) {
  const body = await req.json()
  setVerse(body.verse ?? null)
  return NextResponse.json({ ok: true })
}
