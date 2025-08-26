'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

interface UseNavigationOptions {
  prefetchOnHover?: boolean
  prefetchDelay?: number
  enableTransitions?: boolean
}

export function useNavigation(options: UseNavigationOptions = {}) {
  const {
    prefetchOnHover = true,
    prefetchDelay = 100,
    enableTransitions = true
  } = options

  const router = useRouter()
  const pathname = usePathname()
  const [isNavigating, setIsNavigating] = useState(false)
  const [prefetchedRoutes, setPrefetchedRoutes] = useState<Set<string>>(new Set())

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

    if (enableTransitions) {
      setIsNavigating(true)
    }

    // Prefetch if not already done
    if (!prefetchedRoutes.has(href)) {
      router.prefetch(href)
    }

    // Small delay to show loading state
    await new Promise(resolve => setTimeout(resolve, 50))
    
    router.push(href)
  }, [router, pathname, prefetchedRoutes, enableTransitions])

  // Handle hover prefetching
  const handleMouseEnter = useCallback((href: string) => {
    if (prefetchOnHover) {
      setTimeout(() => prefetchRoute(href), prefetchDelay)
    }
  }, [prefetchRoute, prefetchOnHover, prefetchDelay])

  // Reset navigation state when route changes
  useEffect(() => {
    if (isNavigating) {
      const timer = setTimeout(() => setIsNavigating(false), 300)
      return () => clearTimeout(timer)
    }
  }, [pathname, isNavigating])

  return {
    navigate,
    prefetchRoute,
    handleMouseEnter,
    isNavigating,
    currentPath: pathname
  }
}
