import type { DetectedVerse } from '@/app/sermon/SermonClient'

type Client = ReadableStreamDefaultController<Uint8Array>

// Use globalThis so all API routes share the same instance in Next.js dev mode,
// where each route file gets its own module cache.
const g = globalThis as typeof globalThis & {
  __verseClients: Set<Client>
  __currentVerse: DetectedVerse | null
  __verseEncoder: TextEncoder
}

if (!g.__verseClients) g.__verseClients = new Set()
if (g.__currentVerse === undefined) g.__currentVerse = null
if (!g.__verseEncoder) g.__verseEncoder = new TextEncoder()

export function addClient(controller: Client) {
  g.__verseClients.add(controller)
}

export function removeClient(controller: Client) {
  g.__verseClients.delete(controller)
}

export function getCurrentVerse(): DetectedVerse | null {
  return g.__currentVerse
}

export function setVerse(verse: DetectedVerse | null) {
  g.__currentVerse = verse
  const payload = g.__verseEncoder.encode(`data: ${JSON.stringify(verse)}\n\n`)
  g.__verseClients.forEach((client) => {
    try {
      client.enqueue(payload)
    } catch {
      g.__verseClients.delete(client)
    }
  })
}
