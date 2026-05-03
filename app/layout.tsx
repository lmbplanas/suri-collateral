import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Suri Collateral Studio',
  description: 'Generate on-brand marketing assets for Suri — the Philippine prediction market.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
