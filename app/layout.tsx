// Layout racine : Inter (corps), Navbar sur toutes les pages.

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'DataChat — Analysez vos données en français',
  description:
    'Posez des questions sur vos fichiers CSV et Excel, obtenez des réponses et des graphiques instantanément.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={`${inter.variable} h-full`}>
      <body className={`${inter.className} h-full bg-gray-50 antialiased`}>
        <div className="flex min-h-full flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  )
}
