'use client'

import { useEffect, useState } from 'react'
import type { DetectedVerse } from '@/app/sermon/SermonClient'

export default function DisplayClient() {
  const [verse, setVerse] = useState<DetectedVerse | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Override root layout's black background so OBS transparency works
    document.body.style.background = 'transparent'
    document.documentElement.style.background = 'transparent'
    return () => {
      document.body.style.background = ''
      document.documentElement.style.background = ''
    }
  }, [])

  useEffect(() => {
    const es = new EventSource('/api/verse-stream')
    es.onmessage = (e) => {
      const data = JSON.parse(e.data) as DetectedVerse | null
      if (data) {
        setVisible(false)
        setTimeout(() => {
          setVerse(data)
          setVisible(true)
        }, 300)
      } else {
        setVisible(false)
        setTimeout(() => setVerse(null), 300)
      }
    }
    return () => es.close()
  }, [])

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400&family=EB+Garamond:wght@400;500&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        html, body {
          width: 100%;
          height: 100%;
          background: transparent !important;
          overflow: hidden;
        }

        .display-root {
          width: 100vw;
          height: 100vh;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          padding-bottom: 60px;
          background: transparent;
        }

        .verse-overlay {
          max-width: 1100px;
          width: 92%;
          background: rgba(5, 5, 12, 0.88);
          border: 1px solid rgba(201, 168, 76, 0.35);
          border-radius: 6px;
          padding: 32px 48px 36px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .verse-overlay.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .overlay-reference {
          font-family: 'Playfair Display', serif;
          font-size: clamp(1rem, 2vw, 1.5rem);
          color: #c9a84c;
          text-align: center;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .overlay-divider {
          width: 50px;
          height: 1px;
          background: rgba(201, 168, 76, 0.4);
          margin: 0 auto;
        }

        .overlay-translations {
          display: grid;
          grid-template-columns: 1fr 1px 1fr;
          gap: 32px;
          align-items: start;
        }

        .overlay-col-divider {
          background: rgba(201, 168, 76, 0.2);
          align-self: stretch;
        }

        .overlay-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .overlay-label {
          font-family: 'EB Garamond', serif;
          font-size: clamp(0.6rem, 1vw, 0.75rem);
          color: rgba(201, 168, 76, 0.65);
          letter-spacing: 0.28em;
          text-transform: uppercase;
        }

        .overlay-text {
          font-family: 'EB Garamond', serif;
          font-size: clamp(1rem, 1.8vw, 1.35rem);
          color: rgba(255, 255, 255, 0.93);
          line-height: 1.7;
          font-style: italic;
        }

        @media (max-width: 700px) {
          .overlay-translations {
            grid-template-columns: 1fr;
          }
          .overlay-col-divider { display: none; }
        }
      `}} />

      <div className="display-root">
        {verse && (
          <div className={`verse-overlay ${visible ? 'visible' : ''}`}>
            <div className="overlay-reference">{verse.reference}</div>
            <div className="overlay-divider" />
            <div className="overlay-translations">
              <div className="overlay-block">
                <div className="overlay-label">New International Version</div>
                <div className="overlay-text">&ldquo;{verse.niv}&rdquo;</div>
              </div>
              <div className="overlay-col-divider" />
              <div className="overlay-block">
                <div className="overlay-label">King James Version</div>
                <div className="overlay-text">&ldquo;{verse.kjv}&rdquo;</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
