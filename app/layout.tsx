import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://example.com'), // change to your domain after deploy
  title: 'TEAM HAPPY ⟷ SEEM HAPPY — BANANA BANDWIDTH',
  description: 'Art that runs. Live π-glitch, vibe toggle, and Khangai anchor.',
  openGraph: {
    type: 'website',
    title: 'TEAM HAPPY ⟷ SEEM HAPPY — BANANA BANDWIDTH',
    description: 'Art that runs. Live π-glitch, vibe toggle, and Khangai anchor.',
    images: [{ url: '/banana_bandwidth_social_card.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TEAM HAPPY ⟷ SEEM HAPPY — BANANA BANDWIDTH',
    description: 'Art that runs. Live π-glitch, vibe toggle, and Khangai anchor.',
    images: ['/banana_bandwidth_social_card.png'],
  },
  alternates: { languages: { en: '/en', mn: '/mn' } },
  themeColor: '#0f172a',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100">
        <div className="crt-overlay" />
        {children}
      </body>
    </html>
  )
}
