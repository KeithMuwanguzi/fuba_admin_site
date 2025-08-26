'use client'

import { cn } from '@/lib/utils'

interface LoadingOverlayProps {
  isLoading: boolean
  className?: string
  children?: React.ReactNode
}

export function LoadingOverlay({ isLoading, className, children }: LoadingOverlayProps) {
  return (
    <div className={cn('relative', className)}>
      {children}
      {isLoading && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg transition-all duration-200">
          <div className="flex flex-col items-center space-y-3">
            <div className="relative">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-orange-500"></div>
              <div className="absolute inset-0 rounded-full h-8 w-8 border-2 border-transparent border-t-orange-300 animate-spin" 
                   style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
            </div>
            <p className="text-sm text-slate-600 font-medium">Loading...</p>
          </div>
        </div>
      )}
    </div>
  )
}

interface PageSkeletonProps {
  className?: string
}

export function PageSkeleton({ className }: PageSkeletonProps) {
  return (
    <div className={cn('animate-pulse space-y-6', className)}>
      {/* Header skeleton */}
      <div className="space-y-3">
        <div className="h-8 bg-slate-200 rounded-lg w-1/3"></div>
        <div className="h-4 bg-slate-200 rounded w-1/2"></div>
      </div>
      
      {/* Content skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            <div className="h-6 bg-slate-200 rounded w-3/4"></div>
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 rounded"></div>
              <div className="h-4 bg-slate-200 rounded w-5/6"></div>
            </div>
            <div className="h-10 bg-slate-200 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  )
}
