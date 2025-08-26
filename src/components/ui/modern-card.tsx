import React from 'react'
import { cn } from '@/lib/utils'

interface ModernCardProps {
  children: React.ReactNode
  className?: string
  gradient?: string
  hover?: boolean
  glass?: boolean
}

export function ModernCard({ 
  children, 
  className, 
  gradient,
  hover = true,
  glass = true,
  ...props 
}: ModernCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border shadow-lg transition-all duration-300",
        glass && "bg-white/80 backdrop-blur-sm border-slate-200/60",
        hover && "hover:shadow-xl hover:scale-[1.02]",
        gradient && `bg-gradient-to-br ${gradient}`,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

interface ModernCardHeaderProps {
  children: React.ReactNode
  className?: string
}

export function ModernCardHeader({ children, className }: ModernCardHeaderProps) {
  return (
    <div className={cn("p-6 pb-4", className)}>
      {children}
    </div>
  )
}

interface ModernCardContentProps {
  children: React.ReactNode
  className?: string
}

export function ModernCardContent({ children, className }: ModernCardContentProps) {
  return (
    <div className={cn("p-6 pt-0", className)}>
      {children}
    </div>
  )
}

interface ModernCardTitleProps {
  children: React.ReactNode
  className?: string
  icon?: React.ReactNode
}

export function ModernCardTitle({ children, className, icon }: ModernCardTitleProps) {
  return (
    <h3 className={cn("text-xl font-bold text-slate-900 flex items-center", className)}>
      {icon && <div className="mr-3">{icon}</div>}
      {children}
    </h3>
  )
}