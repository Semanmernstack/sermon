# House on the Rock Church — Sermon Live Display

A Next.js App Router app that listens to the pastor via microphone, detects Bible verse references in real time using OpenAI, and displays both NIV and KJV translations on a full-screen projector display.

## How it works

1. Pastor speaks into a microphone connected to the laptop
2. Deepgram streams the audio and transcribes it (hidden from screen)
3. Every 2 seconds, OpenAI scans the transcript buffer for Bible verse references
4. When a verse is detected, it appears full-screen with both NIV and KJV text
5. Between verses, the church name/logo placeholder is shown

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Add API keys
Copy `.env.local.example` to `.env.local` and fill in your keys:
```bash
cp .env.local.example .env.local
```

- **Deepgram**: Sign up at https://console.deepgram.com (free tier available)
- **OpenAI**: Get key at https://platform.openai.com/api-keys

### 3. Run
```bash
npm run dev
```

Open http://localhost:3000 — it redirects to `/sermon`

### 4. For Sunday service
- Use `npm run build && npm start` for production
- Open in full-screen browser (F11) on the projector laptop
- Click **Start Listening** before the sermon begins
- Allow microphone access when prompted

## File structure

```
app/
  sermon/
    page.tsx           Server Component shell
    SermonClient.tsx   Client orchestrator (state management)
    MicListener.tsx    Deepgram WebSocket + mic control bar
    VerseDisplay.tsx   Full-screen projector display
  api/
    deepgram-token/
      route.ts         Issues temporary Deepgram WebSocket token
    detect-verse/
      route.ts         Calls OpenAI to detect Bible verses
  layout.tsx
  page.tsx             Redirects to /sermon
```

## Notes

- The transcript is never shown on screen — only detected verses appear
- The same verse won't appear twice in one session (deduplication)
- The verse panel fades in with a smooth transition each time
- Works best with a good microphone close to the pastor or podium
