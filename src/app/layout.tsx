import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/providers/auth-provider'
import { QueryProvider } from '@/providers/query-provider'
import { NavigationProvider } from '@/providers/navigation-provider'
import { Toaster } from 'sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FUBA Admin Portal',
  description: 'Admin dashboard for Uganda Basketball Fraternity',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <QueryProvider>
          <AuthProvider>
            <NavigationProvider>
              {children}
              <Toaster />
            </NavigationProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}