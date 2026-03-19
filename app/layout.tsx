import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets:  ['latin'],
  variable: '--font-display',
  display:  'swap',
  weight:   ['400', '500', '600', '700'],
})

const dmSans = DM_Sans({
  subsets:  ['latin'],
  variable: '--font-body',
  display:  'swap',
  weight:   ['300', '400', '500'],
})

export const metadata: Metadata = {
  title:       'Lawluxe Nails — Luxury Custom Nails',
  description: 'Shop custom press-on nails, nail kits, and book nail services. Premium nail care in Nigeria.',
  openGraph: {
    title:       'Lawluxe Nails',
    description: 'Luxury custom nails. Shop press-ons, book services.',
    type:        'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`}>
      <body className="font-body bg-brand-cream text-brand-navy antialiased">
        {children}
      </body>
    </html>
  )
}
