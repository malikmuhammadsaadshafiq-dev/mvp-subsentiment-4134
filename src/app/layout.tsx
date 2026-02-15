import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SubSentiment - Reddit Brand Monitoring',
  description: 'Micro-SaaS monitoring Reddit brand sentiment in specific subreddits with trend alerts',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-black text-cyan-50 font-mono">
        {children}
      </body>
    </html>
  )
}