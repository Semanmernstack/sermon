'use client'

import { useRef, useCallback, useEffect } from 'react'
import type { DetectedVerse } from './SermonClient'

type Props = {
  isListening: boolean
  onToggle: (v: boolean) => void
  onVerseDetected: (v: DetectedVerse) => void
}

export default function MicListener({ isListening, onToggle, onVerseDetected }: Props) {
  const socketRef = useRef<WebSocket | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const transcriptBufferRef = useRef<string>('')
  const detectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const processedRef = useRef<Set<string>>(new Set())

  const scheduleDetection = useCallback((text: string) => {
    if (detectTimerRef.current) clearTimeout(detectTimerRef.current)
    detectTimerRef.current = setTimeout(async () => {
      if (!text.trim() || text.trim().length < 10) return
      try {
        const res = await fetch('/api/detect-verse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript: text }),
        })
        const data = await res.json()
        if (data.verse && !processedRef.current.has(data.verse.reference)) {
          processedRef.current.add(data.verse.reference)
          onVerseDetected(data.verse)
          transcriptBufferRef.current = ''
          // Push to SSE stream so /display page and OBS update in real-time
          fetch('/api/current-verse', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ verse: data.verse }),
          }).catch(() => {})
        }
      } catch (e) {
        console.error('Verse detection error:', e)
      }
    }, 2000)
  }, [onVerseDetected])

  const stopListening = useCallback(() => {
    mediaRecorderRef.current?.stop()
    mediaRecorderRef.current?.stream?.getTracks().forEach(t => t.stop())
    socketRef.current?.close()
    socketRef.current = null
    mediaRecorderRef.current = null
    transcriptBufferRef.current = ''
    if (detectTimerRef.current) clearTimeout(detectTimerRef.current)
    onToggle(false)
  }, [onToggle])

  const startListening = useCallback(async () => {
    try {
      // Get temp token from our server
      const tokenRes = await fetch('/api/deepgram-token')
      const { token } = await tokenRes.json()

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      const socket = new WebSocket(
        `wss://api.deepgram.com/v1/listen?model=nova-2&punctuate=true&interim_results=false`,
        ['token', token]
      )

      socketRef.current = socket

      socket.onopen = () => {
        const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
        mediaRecorderRef.current = recorder
        recorder.addEventListener('dataavailable', (e) => {
          if (e.data.size > 0 && socket.readyState === WebSocket.OPEN) {
            socket.send(e.data)
          }
        })
        recorder.start(250)
        onToggle(true)
      }

      socket.onmessage = (msg) => {
        const data = JSON.parse(msg.data)
        const transcript = data?.channel?.alternatives?.[0]?.transcript
        if (transcript && data.is_final) {
          transcriptBufferRef.current += ' ' + transcript
          scheduleDetection(transcriptBufferRef.current.trim())
        }
      }

      socket.onerror = (e) => console.error('Deepgram WS error:', e)
      socket.onclose = () => stopListening()

    } catch (err) {
      console.error('Mic error:', err)
      alert('Could not access microphone. Please allow mic permission.')
    }
  }, [onToggle, scheduleDetection, stopListening])

  useEffect(() => {
    return () => {
      stopListening()
    }
  }, [stopListening])

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .mic-bar {
          background: #111118;
          border-top: 1px solid rgba(201,168,76,0.15);
          padding: 16px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .mic-label {
          font-family: 'EB Garamond', serif;
          font-size: 0.9rem;
          color: rgba(255,255,255,0.35);
          letter-spacing: 0.1em;
        }
        .mic-status {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          color: rgba(255,255,255,0.3);
          font-family: monospace;
        }
        .mic-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #555;
        }
        .mic-dot.active {
          background: #4caf50;
          animation: pulse 1.2s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        .mic-btn {
          padding: 10px 28px;
          border-radius: 4px;
          border: 1px solid;
          font-size: 0.8rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          cursor: pointer;
          font-family: 'EB Garamond', serif;
          transition: all 0.2s;
        }
        .mic-btn.start {
          background: transparent;
          border-color: #c9a84c;
          color: #c9a84c;
        }
        .mic-btn.start:hover {
          background: rgba(201,168,76,0.1);
        }
        .mic-btn.stop {
          background: rgba(220,38,38,0.1);
          border-color: rgba(220,38,38,0.5);
          color: rgba(220,80,80,0.9);
        }
        .mic-btn.stop:hover {
          background: rgba(220,38,38,0.2);
        }
      `}} />
      <div className="mic-bar">
        <div className="mic-label">House on the Rock Church — Sermon Live Display</div>
        <div className="mic-status">
          <div className={`mic-dot ${isListening ? 'active' : ''}`} />
          {isListening ? 'Listening for verses...' : 'Microphone off'}
        </div>
        <button
          className={`mic-btn ${isListening ? 'stop' : 'start'}`}
          onClick={isListening ? stopListening : startListening}
        >
          {isListening ? 'Stop' : 'Start Listening'}
        </button>
      </div>
    </>
  )
}
