'use client'

import { useState, useCallback } from 'react'
import MicListener from './MicListener'
import VerseDisplay from './VerseDisplay'

export type DetectedVerse = {
  reference: string
  niv: string
  kjv: string
}

export default function SermonClient() {
  const [verse, setVerse] = useState<DetectedVerse | null>(null)
  const [isListening, setIsListening] = useState(false)

  const handleVerseDetected = useCallback((v: DetectedVerse) => {
    setVerse(v)
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000', display: 'flex', flexDirection: 'column' }}>
      <VerseDisplay verse={verse} />
      <MicListener
        isListening={isListening}
        onToggle={setIsListening}
        onVerseDetected={handleVerseDetected}
      />
    </div>
  )
}
