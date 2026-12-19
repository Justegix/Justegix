import type { Metadata } from 'next'
import { Cormorant_Garamond, Manrope } from 'next/font/google'
import { Header } from '@/components/Header'
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp'
import { IconSprite } from '@/components/Icon'
import { config } from '@/lib/config'
import './globals.css'

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-serif' })
const sans = Manrope({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: 'Seera Property — Villa & Properti di Bali',
  description: 'Villa pilihan untuk disewa dan dijual di seluruh Bali.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <IconSprite />
        <Header whatsapp={config.whatsapp} />
        {children}
        <FloatingWhatsApp whatsapp={config.whatsapp} />
      </body>
    </html>
  )
}
