import React from 'react'
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  gradient: string
  bgGradient: string
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
  className?: string
  index?: number
}

export function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  gradient,
  bgGradient,
  change,
  changeType = 'neutral',
  className,
  index = 0
}: StatsCardProps) {
  return (
    <div 
      className={cn(
        "group hover:shadow-xl hover:scale-[1.02] transition-all duration-300 bg-white/80 backdrop-blur-sm border-slate-200/60 shadow-lg animate-slide-up rounded-xl p-6",
        className
      )}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-600 mb-2">{title}</p>
          <p className="text-3xl font-bold text-slate-900 mb-1">{value}</p>
          {description && <p className="text-sm text-slate-500">{description}</p>}
        </div>
        <div className={cn(
          "p-3 rounded-xl group-hover:scale-110 transition-transform duration-300",
          `bg-gradient-to-br ${bgGradient}`
        )}>
          <Icon className={cn(
            "h-6 w-6",
            `bg-gradient-to-br ${gradient} bg-clip-text text-transparent`
          )} />
        </div>
      </div>
      
      {change && (
        <div className="flex items-center justify-between">
          <div className={cn(
            "flex items-center space-x-1 text-xs font-medium",
            changeType === 'positive' ? 'text-emerald-600' : 
            changeType === 'negative' ? 'text-red-600' : 'text-slate-600'
          )}>
            {changeType === 'positive' && <TrendingUp className="h-3 w-3" />}
            {changeType === 'negative' && <TrendingDown className="h-3 w-3" />}
            <span>{change}</span>
          </div>
          <div className="text-xs text-slate-400">vs last month</div>
        </div>
      )}
    </div>
  )
}