import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'GuessTheBeat',
  description: 'Угадай трек по отрывку',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}