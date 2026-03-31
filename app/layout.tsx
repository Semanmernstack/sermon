import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'House on the Rock Church — Live Sermon Display',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: '#000', overflow: 'hidden' }}>
        {children}
      </body>
    </html>
  )
}
