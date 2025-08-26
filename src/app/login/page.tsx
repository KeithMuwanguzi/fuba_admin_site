'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/providers/auth-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, Shield, Users, BarChart3, AlertCircle } from 'lucide-react'
// import { toast } from 'sonner';

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { signIn, admin } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (admin) {
      router.push('/dashboard')
    }
  }, [admin, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await signIn(email, password)
      // toast.success('Successfully logged in!')
      // Navigation will happen automatically via useEffect
    } catch (error: any) {
      console.error('Login error:', error.message)
      const errorMessage = error.message || 'Invalid credentials. Please check your email and password.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const roleInfo = [
    {
      role: 'Super Admin',
      description: 'Full system access and management',
      icon: Shield,
      color: 'bg-red-100 text-red-800'
    },
    {
      role: 'Team Admin',
      description: 'Manage team data and players',
      icon: Users,
      color: 'bg-blue-100 text-blue-800'
    },
    {
      role: 'Stats Admin',
      description: 'Record game statistics',
      icon: BarChart3,
      color: 'bg-green-100 text-green-800'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
      <div className="flex min-h-screen">
        {/* Left side - Branding and Info */}
        <div className="hidden lg:flex lg:w-5/9 bg-gradient-to-br from-orange-600 to-orange-800 p-12 text-white">
          <div className="flex flex-col justify-center max-w-md mx-auto">
            <div className="mb-8">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mr-4">
                  <span className="text-2xl font-bold text-orange-600">F</span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold">FUBA</h1>
                  <p className="text-orange-100">Admin Portal</p>
                </div>
              </div>
              <h2 className="text-4xl font-bold mb-4">
                Manage Uganda Basketball
              </h2>
              <p className="text-xl text-orange-100 leading-relaxed">
                Professional administration platform for teams, players, and statistics management.
              </p>
            </div>

            <div className="hidden 2xl:block space-y-4">
              <h3 className="text-lg font-semibold mb-4">Admin Roles</h3>
              {roleInfo.map((info) => {
                const Icon = info.icon
                return (
                  <div key={info.role} className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <Icon className="h-5 w-5 text-orange-200" />
                    <div>
                      <p className="font-medium">{info.role}</p>
                      <p className="text-sm text-orange-200">{info.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right side - Login Form */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="max-w-md w-full space-y-8">
            {/* Mobile header */}
            <div className="lg:hidden text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center mr-3">
                  <span className="text-2xl font-bold text-white">F</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">FUBA</h1>
                  <p className="text-gray-600">Admin Portal</p>
                </div>
              </div>
            </div>

            <div className="text-center lg:text-left">
              <h2 className="text-2xl 2xl:text-3xl font-bold text-gray-900">Welcome back</h2>
              <p className="mt-2 text-gray-600 text-[12px] 2xl:text-sm">
                Sign in to your admin account to continue
              </p>
            </div>
            
            <Card className="shadow-xl">
              <CardHeader className="space-y-1 pb-6">
                <CardTitle className="text-lg 2xl:text-xl">Sign In</CardTitle>
                <p className="text-[12px] 2xl:text-sm text-gray-600">
                  Enter your credentials to access the admin portal
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">                  
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-[12px] 2xl:text-sm font-medium text-gray-700">
                      Email address
                    </label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="admin@fuba.ug"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 text-[12px] 2xl:text-sm"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="password" className="block text-[12px] 2xl:text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <div className="relative">
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11 pr-10 text-[12px] 2xl:text-sm"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-gray-400" />
                        ) : (
                          <Eye className="h-4 w-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 bg-orange-600 hover:bg-orange-700 text-white font-medium"
                    disabled={loading}
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Signing in...</span>
                      </div>
                    ) : (
                      'Sign in'
                    )}
                  </Button>
                  {error && (
                    <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-[12px]">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}
                </form>

                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-[11px] 2xl:text-xs text-gray-500 text-center">
                    This is a secure admin portal. Only authorized personnel can access this system.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}