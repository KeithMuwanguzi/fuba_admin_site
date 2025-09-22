'use client'

import { useState } from 'react'
import Image from 'next/image'

interface TeamLogoProps {
  logoUrl?: string | null
  teamName: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

export const TeamLogo = ({
  logoUrl,
  teamName,
  size = 'md',
  className = '',
}: TeamLogoProps) => {
  const [error, setError] = useState(false)
  
  // Size mapping
  const sizeMap = {
    sm: { width: 32, height: 32, fontSize: 'text-xs' },
    md: { width: 48, height: 48, fontSize: 'text-sm' },
    lg: { width: 64, height: 64, fontSize: 'text-base' },
    xl: { width: 96, height: 96, fontSize: 'text-lg' },
  }
  
  const { width, height, fontSize } = sizeMap[size]
  
  // Get initials from team name
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }
  
  // If there's no logo URL or there was an error loading the image,
  // display a fallback with team initials
  if (!logoUrl || error) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-200 rounded-md ${className}`}
        style={{ width, height }}
      >
        <span className={`font-semibold ${fontSize}`}>
          {getInitials(teamName)}
        </span>
      </div>
    )
  }
  
  // Otherwise, display the team logo
  return (
    <div 
      className={`relative rounded-md overflow-hidden ${className}`}
      style={{ width, height }}
    >
      <Image
        src={logoUrl}
        alt={`${teamName} logo`}
        fill
        style={{ objectFit: 'contain' }}
        onError={() => setError(true)}
        unoptimized={
          typeof logoUrl === 'string' &&
          (logoUrl.includes('pinata') || logoUrl.includes('ipfs'))
            ? true
            : undefined
        }
      />
    </div>
  )}
