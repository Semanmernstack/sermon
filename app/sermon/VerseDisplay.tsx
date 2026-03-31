'use client'

import { useEffect, useState } from 'react'
import type { DetectedVerse } from './SermonClient'

type Props = {
  verse: DetectedVerse | null
}

export default function VerseDisplay({ verse }: Props) {
  const [visible, setVisible] = useState(false)
  const [displayed, setDisplayed] = useState<DetectedVerse | null>(null)

  useEffect(() => {
    if (verse) {
      setVisible(false)
      setTimeout(() => {
        setDisplayed(verse)
        setVisible(true)
      }, 400)
    }
  }, [verse])

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400&family=EB+Garamond:wght@400;500&display=swap');

        .verse-root {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0a0a0f;
          position: relative;
          overflow: hidden;
          font-family: 'EB Garamond', serif;
        }

        .bg-cross {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          opacity: 0.03;
        }

        .bg-cross svg {
          width: 600px;
          height: 600px;
        }

        .corner-accent {
          position: absolute;
          width: 80px;
          height: 80px;
          border-color: #c9a84c;
          border-style: solid;
          opacity: 0.25;
        }
        .corner-accent.tl { top: 32px; left: 32px; border-width: 2px 0 0 2px; }
        .corner-accent.tr { top: 32px; right: 32px; border-width: 2px 2px 0 0; }
        .corner-accent.bl { bottom: 32px; left: 32px; border-width: 0 0 2px 2px; }
        .corner-accent.br { bottom: 32px; right: 32px; border-width: 0 2px 2px 0; }

        /* PLACEHOLDER */
        .placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          text-align: center;
          transition: opacity 0.6s ease;
        }

        .church-name {
          font-family: 'Playfair Display', serif;
          font-weight: 700;
          font-size: clamp(2.5rem, 6vw, 5rem);
          color: #ffffff;
          letter-spacing: 0.04em;
          line-height: 1.1;
          text-transform: uppercase;
        }

        .church-name span {
          color: #c9a84c;
        }

        .church-tagline {
          font-family: 'EB Garamond', serif;
          font-size: clamp(1rem, 2vw, 1.4rem);
          color: rgba(255,255,255,0.4);
          letter-spacing: 0.25em;
          text-transform: uppercase;
        }

        .gold-line {
          width: 120px;
          height: 1px;
          background: #c9a84c;
          opacity: 0.5;
          margin: 8px auto;
        }

        /* VERSE PANEL */
        .verse-panel {
          max-width: 900px;
          width: 90%;
          display: flex;
          flex-direction: column;
          gap: 36px;
          transition: opacity 0.5s ease, transform 0.5s ease;
        }

        .verse-panel.hidden {
          opacity: 0;
          transform: translateY(16px);
        }

        .verse-panel.shown {
          opacity: 1;
          transform: translateY(0);
        }

        .verse-reference {
          font-family: 'Playfair Display', serif;
          font-size: clamp(1.2rem, 2.5vw, 1.8rem);
          color: #c9a84c;
          text-align: center;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .verse-divider {
          width: 60px;
          height: 1px;
          background: #c9a84c;
          opacity: 0.4;
          margin: 0 auto;
        }

        .verse-translations {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
        }

        @media (max-width: 700px) {
          .verse-translations { grid-template-columns: 1fr; }
        }

        .translation-block {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .translation-label {
          font-size: clamp(0.65rem, 1.2vw, 0.8rem);
          color: rgba(201,168,76,0.7);
          letter-spacing: 0.3em;
          text-transform: uppercase;
          font-family: 'EB Garamond', serif;
        }

        .translation-text {
          font-family: 'EB Garamond', serif;
          font-size: clamp(1.1rem, 2.2vw, 1.55rem);
          color: rgba(255,255,255,0.92);
          line-height: 1.75;
          font-style: italic;
        }

        .translation-divider {
          width: 1px;
          background: rgba(201,168,76,0.2);
          align-self: stretch;
          margin: auto 0;
        }
      `}} />

      <div className="verse-root">
        {/* Background cross watermark */}
        <div className="bg-cross">
          <svg viewBox="0 0 200 200" fill="white">
            <rect x="85" y="20" width="30" height="160"/>
            <rect x="20" y="60" width="160" height="30"/>
          </svg>
        </div>

        {/* Corner accents */}
        <div className="corner-accent tl" />
        <div className="corner-accent tr" />
        <div className="corner-accent bl" />
        <div className="corner-accent br" />

        {/* PLACEHOLDER */}
        {!displayed && (
          <div className="placeholder">
            <div className="gold-line" />
            <div className="church-name">
              House on the<br /><span>Rock Church</span>
            </div>
            <div className="church-tagline">Built on the word</div>
            <div className="gold-line" />
          </div>
        )}

        {/* VERSE */}
        {displayed && (
          <div className={`verse-panel ${visible ? 'shown' : 'hidden'}`}>
            <div className="verse-reference">{displayed.reference}</div>
            <div className="verse-divider" />
            <div className="verse-translations">
              <div className="translation-block">
                <div className="translation-label">New International Version</div>
                <div className="translation-text">"{displayed.niv}"</div>
              </div>
              <div className="translation-divider" />
              <div className="translation-block">
                <div className="translation-label">King James Version</div>
                <div className="translation-text">"{displayed.kjv}"</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
