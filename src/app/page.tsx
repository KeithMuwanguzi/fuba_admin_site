'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/providers/auth-provider'

export default function HomePage() {
  const { admin, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (admin) {
        router.push('/dashboard')
      } else {
        router.push('/login')
      }
    }
  }, [admin, loading, router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 flex items-center justify-center">
      <div className="text-center">
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 bg-orange-600 rounded-xl flex items-center justify-center mr-4">
            <span className="text-3xl font-bold text-white">F</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">FUBA</h1>
            <p className="text-gray-600">Admin Portal</p>
          </div>
        </div>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading your dashboard...</p>
      </div>
    </div>
  )
}