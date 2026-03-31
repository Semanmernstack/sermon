import { addClient, removeClient, getCurrentVerse } from '@/lib/verseStore'

const encoder = new TextEncoder()

export async function GET() {
  let clientController: ReadableStreamDefaultController<Uint8Array>

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      clientController = controller
      addClient(controller)
      // Send the current verse immediately so the display syncs on connect
      const current = getCurrentVerse()
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(current)}\n\n`))
    },
    cancel() {
      removeClient(clientController)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
