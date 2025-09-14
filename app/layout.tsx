import './globals.css'
import { ReactNode } from 'react'

export const metadata = {
  title: 'Absensi Guru SMKS Muhammadiyah Satui',
  description: 'Sistem absensi guru mobile-first, aman, dan SEO-friendly.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className="h-full">
      <body className="min-h-full bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-50 font-inter">
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:p-2">Lewati ke konten</a>
        {children}
      </body>
    </html>
  )
}
