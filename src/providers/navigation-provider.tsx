'use client'

import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'

interface NavigationContextType {
  isNavigating: boolean
  navigate: (href: string) => Promise<void>
  prefetchRoute: (href: string) => void
  currentPath: string
  navigationHistory: string[]
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined)

interface NavigationProviderProps {
  children: React.ReactNode
}

export function NavigationProvider({ children }: NavigationProviderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isNavigating, setIsNavigating] = useState(false)
  const [prefetchedRoutes, setPrefetchedRoutes] = useState<Set<string>>(new Set())
  const [navigationHistory, setNavigationHistory] = useState<string[]>([])

  // Track navigation history
  useEffect(() => {
    setNavigationHistory(prev => {
      const newHistory = [...prev]
      if (newHistory[newHistory.length - 1] !== pathname) {
        newHistory.push(pathname)
        // Keep only last 10 entries
        return newHistory.slice(-10)
      }
      return newHistory
    })
  }, [pathname])

  // Prefetch a route
  const prefetchRoute = useCallback((href: string) => {
    if (!prefetchedRoutes.has(href)) {
      router.prefetch(href)
      setPrefetchedRoutes(prev => new Set(prev).add(href))
    }
  }, [router, prefetchedRoutes])

  // Navigate with loading state
  const navigate = useCallback(async (href: string) => {
    if (pathname === href) return

    setIsNavigating(true)

    // Prefetch if not already done
    if (!prefetchedRoutes.has(href)) {
      router.prefetch(href)
    }

    // Small delay for smooth UX
    await new Promise(resolve => setTimeout(resolve, 100))
    
    router.push(href)
    
    // Reset navigation state after a delay
    setTimeout(() => setIsNavigating(false), 300)
  }, [router, pathname, prefetchedRoutes])

  const value: NavigationContextType = {
    isNavigating,
    navigate,
    prefetchRoute,
    currentPath: pathname,
    navigationHistory
  }

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  )
}

export function useNavigationContext() {
  const context = useContext(NavigationContext)
  if (context === undefined) {
    throw new Error('useNavigationContext must be used within a NavigationProvider')
  }
  return context
}
