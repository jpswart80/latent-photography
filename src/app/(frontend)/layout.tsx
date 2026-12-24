import type { Metadata, Viewport } from 'next'
import { Inter_Tight, Syne } from 'next/font/google'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { ThemeScript } from '@/components/ThemeScript'
import { getGalleries, getSite } from '@/lib/content'

import './globals.css'

const inter = Inter_Tight({ subsets: ['latin'], weight: ['200', '300', '400'], variable: '--font-inter-tight', display: 'swap' })
const syne = Syne({ subsets: ['latin'], weight: ['600'], variable: '--font-syne', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SERVER_URL ? new URL(process.env.NEXT_PUBLIC_SERVER_URL) : undefined,
  title: { default: 'Latent Photography', template: '%s · Latent Photography' },
  description: 'Portrait, fashion and editorial photography in Johannesburg.',
}

export const viewport: Viewport = {
  themeColor: '#0e1011',
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [site, galleries] = await Promise.all([getSite(), getGalleries()])
  const menu = galleries.map((g) => ({ title: g.title, href: g.href, category: g.category, thumb: g.cover.thumb, pos: g.cover.pos }))
  return (
    <html lang="en" data-theme="dark" data-head="full" className={`${inter.variable} ${syne.variable}`} suppressHydrationWarning>
      <head>
        <ThemeScript />
        <noscript>
          <style>{'.hero-loader{display:none}'}</style>
        </noscript>
      </head>
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <Header galleries={menu} whatsapp={site.whatsapp} />
        <div id="content">{children}</div>
        <Footer site={site} galleries={galleries} />
      </body>
    </html>
  )
}
