'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/providers/auth-provider'
import { useNavigationContext } from '@/providers/navigation-provider'
import { LoadingOverlay } from '@/components/ui/loading-overlay'
import { Button } from '@/components/ui/button'
import {
  LayoutDashboard,
  Users,
  Shield,
  Calendar,
  BarChart3,
  FileText,
  Settings,
  Menu,
  X,
  LogOut,
  UserCog,
  Trophy,
  ChevronRight,
  Bell,
  Search
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavigationItem {
  name: string
  href: string
  icon: any
  permission: string | null
}

const getNavigationItems = (permissions: any): NavigationItem[] => {
  console.log('getNavigationItems - permissions check:', {
    role: permissions.getNormalizedRole(),
    hasPlayersView: permissions.hasPermission('players:view'),
    allPermissions: permissions.getPermissions()
  })

  const items: NavigationItem[] = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, permission: null },
  ]

  if (permissions.hasPermission('players:view') || permissions.getNormalizedRole() === 'player') {
    items.push({ name: 'Players', href: '/dashboard/players', icon: Users, permission: 'players:view' })
  }

  // Hide teams and leagues from Player role
  if (permissions.hasPermission('teams:view') && permissions.getNormalizedRole() !== 'player') {
    items.push({ name: 'Leagues', href: '/dashboard/leagues', icon: Trophy, permission: 'teams:view' })
    items.push({ name: 'Teams', href: '/dashboard/teams', icon: Shield, permission: 'teams:view' })
  }

  if (permissions.hasPermission('games:view')) {
    items.push({ name: 'Fixtures', href: '/dashboard/fixtures', icon: Calendar, permission: 'games:view' })
  }

  if (permissions.hasPermission('stats:view')) {
    items.push({ name: 'Statistics', href: '/dashboard/stats', icon: BarChart3, permission: 'stats:view' })
  }

  if (permissions.hasPermission('contracts:view')) {
    items.push({ name: 'Contracts', href: '/dashboard/contracts', icon: FileText, permission: 'contracts:view' })
  }

  if (permissions.hasPermission('blog:view')) {
    items.push({ name: 'Blog', href: '/dashboard/blog', icon: FileText, permission: 'blog:view' })
  }

  if (permissions.hasPermission('system:admin_manage')) {
    items.push({ name: 'User Management', href: '/dashboard/users', icon: UserCog, permission: 'system:admin_manage' })
  }

  if (permissions.hasPermission('system:admin_manage') || permissions.hasPermission('system:settings')) {
    items.push({ name: 'Settings', href: '/dashboard/settings', icon: Settings, permission: 'system:settings' })
  }

  return items
}

interface AdminLayoutProps {
  children: React.ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const { user, admin, permissions, logout } = useAuth()
  const { navigate, prefetchRoute, isNavigating } = useNavigationContext()

  const navigation = getNavigationItems(permissions)

  const handleNavigation = useCallback((href: string, e: React.MouseEvent) => {
    e.preventDefault()
    setSidebarOpen(false) // Close mobile sidebar
    navigate(href)
  }, [navigate])

  const handleLogout = async () => {
    // alert(admin?.username);
    await logout(admin?.username||"");
  }

  return (
    <div className="h-screen flex overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Mobile sidebar */}
      <div className={cn(
        "fixed inset-0 flex z-40 md:hidden transition-all duration-300",
        sidebarOpen ? "block" : "hidden"
      )}>
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white/95 backdrop-blur-xl border-r border-white/20 shadow-2xl">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <SidebarContent />
        </div>
      </div>

      {/* Static sidebar for desktop */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-72">
          <SidebarContent />
        </div>
      </div>

      <div className="flex flex-col w-0 flex-1 overflow-hidden">


        {/* Header */}
        <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center space-x-4">
                <button
                  className="md:hidden -ml-0.5 -mt-0.5 h-10 w-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="hidden md:flex items-center space-x-3">
                  <div className="relative">
                    {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search..."
                      className="pl-10 pr-4 py-2 w-64 text-sm border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white focus:border-orange-300 focus:ring-2 focus:ring-orange-100 transition-all outline-none"
                    /> */}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                  <Bell className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-orange-500 text-white text-[8px] rounded-full flex items-center justify-center">3</span>
                </button>
                <div className="flex items-center space-x-3">
                  
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center shadow-sm">
                    <span className="text-sm font-semibold text-white">
                      {admin?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold text-slate-900">{admin?.name || admin?.username || user?.email}</p>
                    <p className="text-[9px] text-slate-500">{admin?.role?.replace(/([A-Z])/g, ' $1').trim()}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout} className="border-slate-200 hover:bg-slate-50">
                  <LogOut className="h-4 w-4 mr-2" />
                  <span className='text-[12px]'>Logout</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 relative overflow-y-auto focus:outline-none bg-gradient-to-b from-transparent to-slate-50/30">
          <LoadingOverlay isLoading={isNavigating}>
            <div className="py-8">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                {children}
              </div>
            </div>
          </LoadingOverlay>
        </main>
      </div>
    </div>
  )

  function SidebarContent() {
    return (
      <div className="flex flex-col h-full bg-white/95 backdrop-blur-xl border-r border-slate-200/60 shadow-xl">
        <div className="flex-1 flex flex-col pt-6 pb-4 overflow-y-auto">
          {/* Logo Section */}
          <div className="flex items-center flex-shrink-0 px-6 mb-8">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mr-3 shadow-lg">
                <span className="text-white font-bold text-xl">F</span>
              </div>
              <div>
                <span className="text-2xl font-bold gradient-text">FUBA</span>
                <p className="text-xs text-slate-500 font-medium">Admin Portal</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={(e) => handleNavigation(item.href, e)}
                  onMouseEnter={() => prefetchRoute(item.href)}
                  className={cn(
                    "group flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 hover:scale-[1.02] transform-gpu",
                    isActive
                      ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  )}
                >
                  <div className="flex items-center">
                    <Icon className={cn(
                      "mr-3 flex-shrink-0 h-5 w-5 transition-colors",
                      isActive ? "text-white" : "text-slate-400 group-hover:text-slate-600"
                    )} />
                    {item.name}
                  </div>
                  {isActive && (
                    <ChevronRight className="h-4 w-4 text-white/80" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* User Profile Section */}
          <div className="flex-shrink-0 px-4 py-4 border-t border-slate-200/60 bg-slate-50/50">
            <div className="flex items-center p-3 rounded-xl bg-white/80 shadow-sm">
              <div className="w-10 h-10 bg-gradient-to-br from-slate-400 to-slate-600 rounded-xl flex items-center justify-center">
                <span className="text-sm font-semibold text-white">
                  {admin?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {admin?.name || admin?.username || 'Admin User'}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {admin?.role?.replace(/([A-Z])/g, ' $1').trim() || 'User'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }
}