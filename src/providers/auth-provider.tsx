'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { Employee, AuthUser } from '@/types'
import { usePermissions } from '@/lib/permissions'
import { apiClient, authApi, useAuthenticate, useLogout } from '@/lib/api'

interface AuthContextType {
  admin: AuthUser | null
  user: AuthUser | null // Alias for consistency
  loading: boolean
  permissions: any // PermissionChecker instance
  signIn: (email: string, password: string) => Promise<void>
  logout: (username:string) => Promise<void>
  refreshAdmin: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const permissions = usePermissions(admin)

  const refreshAdmin = async () => {
    if (admin?.email) {
      try {
        // For now, just refresh from localStorage
        const adminData = localStorage.getItem('admin_data')
        if (adminData) {
          const parsedEmployee = JSON.parse(adminData) as Employee
          const authUser = convertEmployeeToAuthUser(parsedEmployee)
          setAdmin(authUser)
        }
      } catch (error) {
        console.error('Error refreshing admin data:', error)
      }
    }
  }

  const convertEmployeeToAuthUser = (employee: Employee): AuthUser => {
    return {
      id: employee.UserId,
      username: employee.Username,
      email: employee.Email,
      role: employee.RoleName,
      roleId: employee.RoleId,
      isActive: employee.IsActive,
      lastLoginDate: employee.LastLoginDate,
      name: employee.Username, // Use username as display name
      lastLogin: employee.LastLoginDate, // Alias for compatibility
    }
  }

  useEffect(() => {
    // Check for existing token on app load
    const checkExistingAuth = async () => {
      try {
        const token = localStorage.getItem('auth_token')
        const adminData = localStorage.getItem('admin_data')

        if (token && adminData) {
          apiClient.setToken(token)
          const parsedEmployee = JSON.parse(adminData) as Employee
          const authUser = convertEmployeeToAuthUser(parsedEmployee)
          setAdmin(authUser)
        }
      } catch (error) {
        console.error('Error checking existing auth:', error)
        // Clear invalid data
        localStorage.removeItem('auth_token')
        localStorage.removeItem('admin_data')
      } finally {
        setLoading(false)
      }
    }

    checkExistingAuth()
  }, [])

  // Use the mutations from our hooks
  const authenticateMutation = useAuthenticate()
  const logoutMutation = useLogout()

  const signIn = async (email: string, password: string) => {
    try {
      const { Token, Employee: employeeData } = await authenticateMutation.mutateAsync({ email, password })

      // Store auth data
      localStorage.setItem('auth_token', Token)
      localStorage.setItem('admin_data', JSON.stringify(employeeData))

      // Convert Employee to AuthUser format for the context
      const authUser = convertEmployeeToAuthUser(employeeData)
      setAdmin(authUser)

      // Set token in API client
      apiClient.setToken(Token)
    } catch (error) {
      console.error('Sign in error:', error)
      throw error
    }
  }

  const logout = async (username: string) => {
    try {
      await logoutMutation.mutateAsync(username)
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Clear local storage
      localStorage.removeItem('auth_token')
      localStorage.removeItem('admin_data')
      setAdmin(null)
    }
  }

  return (
    <AuthContext.Provider value={{
      admin,
      user: admin, // Alias for consistency
      loading,
      permissions,
      signIn,
      logout,
      refreshAdmin
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}