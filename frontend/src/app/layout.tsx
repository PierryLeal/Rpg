import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Cinzel, Merriweather } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel', weight: ['400', '600', '700', '900'] })
const merriweather = Merriweather({ subsets: ['latin'], variable: '--font-merriweather', weight: ['300', '400', '700'] })

export const metadata: Metadata = {
  title: 'Taverna Digital — D&D Online',
  description: 'Plataforma completa de Dungeons & Dragons online. Crie personagens, gerencie campanhas e aventure-se em mundos fantásticos.',
  icons: { icon: '/favicon.ico' },
  openGraph: {
    title: 'Taverna Digital — D&D Online',
    description: 'Sua plataforma de RPG de mesa digital',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={`${inter.variable} ${cinzel.variable} ${merriweather.variable} font-inter bg-dnd-dark-bg text-dnd-parchment antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
