'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/providers/auth-provider'
import { AdminLayout } from '@/components/admin-layout'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { admin, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !admin) {
      router.push('/login')
    }
  }, [admin, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center">
        <div className="text-center p-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200/60 transform-gpu">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-200 border-t-orange-500 mx-auto will-change-transform"></div>
            <div className="absolute inset-0 rounded-full h-16 w-16 border-4 border-transparent border-t-orange-300 animate-spin mx-auto will-change-transform" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          <p className="mt-6 text-slate-700 font-semibold text-lg">Loading your dashboard...</p>
          <p className="text-slate-500 text-sm mt-1">Optimizing for the best experience</p>
        </div>
      </div>
    )
  }

  if (!admin) {
    return null
  }

  return <AdminLayout>{children}</AdminLayout>
}