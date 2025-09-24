// src/app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { SessionProvider } from 'next-auth/react'
import { Toaster } from 'sonner'
import { Providers } from './providers'
import { Header } from '@/components/landing/header'
import { Footer } from '@/components/landing/footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SwasthyaSetu - Rural Healthcare Solutions',
  description: 'Connecting rural communities to quality healthcare through telemedicine and digital health solutions.',
  keywords: 'telemedicine, rural healthcare, digital health, online consultation',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Header />
          <main>{children}</main>
          <Footer />
          <Toaster position="top-right" />
        </Providers>
      </body>
    </html>
  )
}