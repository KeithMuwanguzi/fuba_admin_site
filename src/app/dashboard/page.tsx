'use client'

import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/providers/auth-provider'
import { PageWrapper } from '@/components/ui/page-wrapper'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Users,
  Shield,
  Calendar,
  Activity,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Target,
} from 'lucide-react'
import { api } from '@/lib/api'
import { PERMISSIONS } from '@/lib/permissions'
import { Game } from '@/lib/api'

async function getDashboardStats(adminRole: string, teamId?: string) {
  // Get dashboard stats from the API
  const stats = await api.dashboard.getStats()
  
  // For now, we'll create mock data for games since we don't have the games endpoint data
  // You can replace this with actual games data when available
  const mockRecentGames: Game[] = []
  const mockTodaysGames: Game[] = []

  return {
    totalPlayers: stats.TotalPlayers,
    totalTeams: stats.TotalTeams,
    totalUsers: stats.TotalUsers,
    upcomingGames: stats.UpcomingGames,
    liveGames: stats.LiveGames,
    completedGames: stats.CompletedGames,
    gamesOfTheWeek: stats.GamesOfTheWeek,
    activeTeams: stats.ActiveTeams,
    totalGames: stats.TotalGames,
    recentGames: mockRecentGames,
    todaysGames: mockTodaysGames
  }
}

export default function DashboardPage() {
  const { admin, permissions } = useAuth()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats', admin?.role, admin?.teamId],
    queryFn: () => getDashboardStats(admin?.role || 'Player', admin?.teamId),
    enabled: !!admin,
  })

  if (!admin) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center p-6 bg-white rounded-lg border border-slate-200">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Access Denied</h2>
          <p className="text-sm text-slate-600">You need to be logged in to access this page.</p>
        </div>
      </div>
    )
  }

  // Check if user can view dashboard
  if (!permissions.canViewDashboard()) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center p-6 bg-white rounded-lg border border-slate-200">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Access Denied</h2>
          <p className="text-sm text-slate-600">You don&apos;t have permission to access the dashboard.</p>
        </div>
      </div>
    )
  }

  const getStatCards = () => {
    const baseCards = []

    if (permissions.hasPermission(PERMISSIONS.PLAYERS_VIEW)) {
      baseCards.push({
        title: admin.role === 'TeamAdmin' ? 'Team Players' : 'Total Players',
        value: stats?.totalPlayers || 0,
        icon: Users,
        description: 'Active roster'
      })
    }

    if (permissions.hasPermission(PERMISSIONS.TEAMS_VIEW)) {
      baseCards.push({
        title: admin.role === 'TeamAdmin' ? 'My Team' : 'Total Teams',
        value: stats?.totalTeams || 0,
        icon: Shield,
        description: 'Registered teams'
      })
    }

    // Add total users card for super admin
    if (admin.role === 'SuperAdmin') {
      baseCards.push({
        title: 'Total Users',
        value: stats?.totalUsers || 0,
        icon: Users,
        description: 'System users'
      })
    }

    if (permissions.hasPermission(PERMISSIONS.GAMES_VIEW)) {
      baseCards.push({
        title: 'Upcoming Games',
        value: stats?.upcomingGames || 0,
        icon: Calendar,
        description: 'Scheduled matches'
      })
    }

    if (permissions.hasPermission(PERMISSIONS.STATS_VIEW)) {
      baseCards.push({
        title: 'Live Games',
        value: stats?.liveGames || 0,
        icon: Activity,
        description: 'Currently playing'
      })
    }

    // if (permissions.hasPermission(PERMISSIONS.CONTRACTS_VIEW)) {
    //   baseCards.push({
    //     title: admin.role === 'TeamAdmin' ? 'Team Contracts' : 'Active Contracts',
    //     value: stats?.activeContracts || 0,
    //     icon: FileText,
    //     description: 'Player agreements'
    //   })
    // }

    return baseCards
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 bg-slate-200 rounded w-32 animate-pulse"></div>
            <div className="h-4 bg-slate-200 rounded w-24 mt-2 animate-pulse"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="bg-white border-slate-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-200 rounded w-20 animate-pulse"></div>
                    <div className="h-6 bg-slate-200 rounded w-16 animate-pulse"></div>
                    <div className="h-3 bg-slate-200 rounded w-24 animate-pulse"></div>
                  </div>
                  <div className="h-9 w-9 bg-slate-200 rounded-lg animate-pulse"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const statCards = getStatCards()

  return (
    <PageWrapper>
      <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 mb-1">Dashboard</h1>
          <div className="flex items-center space-x-2">
            <p className="text-[13px] text-slate-600">Welcome back, <span className="font-medium text-slate-900">{admin.name}</span></p>
            {/* <Badge variant="outline" className="text-xs border-slate-300 text-slate-600">
              {getRoleDisplayName(admin.role)}
            </Badge> */}
          </div>
        </div>
        <div className="flex text-right bg-white border border-slate-200 rounded-lg p-2">
          <span className="text-[10px] text-slate-500">Last login:{" "}</span>
          <span className="text-[10px] font-medium text-slate-900">
            {admin.lastLogin ? new Date(admin.lastLogin).toLocaleDateString() : 'First time'}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="hover:shadow-md transition-shadow bg-white border-slate-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-xs font-medium text-slate-500 mb-1">{stat.title}</p>
                    <p className="text-2xl font-semibold text-slate-900 mb-1">{stat.value}</p>
                    <p className="text-xs text-slate-400">{stat.description}</p>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <Icon className="h-5 w-5 text-slate-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Today's Games Alert */}
      {stats?.todaysGames && stats.todaysGames.length > 0 && (
        <Card className="border-l-2 border-slate-400 bg-slate-50">
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="p-2 bg-slate-600 rounded-lg mr-3">
                <Clock className="h-4 w-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Games Today</h3>
                <p className="text-xs text-slate-600">
                  {stats.todaysGames.length} game{stats.todaysGames.length > 1 ? 's' : ''} scheduled for today
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dashboard Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="bg-white border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-base font-semibold text-slate-900">
              <div className="p-1.5 bg-slate-100 rounded-md mr-2">
                <Activity className="h-4 w-4 text-slate-600" />
              </div>
              Recent Games
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.recentGames?.slice(0, 3).map((game) => (
                <div key={game.id} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="flex-shrink-0">
                    <div className="p-1 bg-slate-600 rounded">
                      <CheckCircle className="h-3 w-3 text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {game.homeTeamId} vs {game.awayTeamId}
                    </p>
                    <p className="text-xs text-slate-500">
                      {game.homeScore} - {game.awayScore} • {new Date(game.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )) || (
                  <div className="text-center py-6">
                    <Target className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">No recent games</p>
                  </div>
                )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="bg-white border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-base font-semibold text-slate-900">
              <div className="p-1.5 bg-slate-100 rounded-md mr-2">
                <BarChart3 className="h-4 w-4 text-slate-600" />
              </div>
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-700">Games This Week</span>
                <Badge className="bg-slate-600 text-white text-xs px-2 py-1">
                  {stats?.gamesOfTheWeek || 0}
                </Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-700">Completed Games</span>
                <Badge className="bg-slate-600 text-white text-xs px-2 py-1">
                  {stats?.completedGames || 0}
                </Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-700">Total Games</span>
                <Badge className="bg-slate-600 text-white text-xs px-2 py-1">
                  {stats?.totalGames || 0}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Role-specific System Overview */}
      {admin.role === 'SuperAdmin' && (
        <Card className="bg-slate-900 text-white border-slate-700">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center">
              <div className="p-1.5 bg-slate-700 rounded-md mr-2">
                <Shield className="h-4 w-4 text-white" />
              </div>
              System Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-slate-800 rounded-lg">
                <div className="p-2 bg-slate-700 rounded-lg mx-auto mb-3 w-fit">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <p className="text-xs text-slate-400 mb-1">Total System Users</p>
                <p className="text-xl font-semibold text-white">{stats?.totalUsers || 0}</p>
              </div>
              <div className="text-center p-4 bg-slate-800 rounded-lg">
                <div className="p-2 bg-slate-700 rounded-lg mx-auto mb-3 w-fit">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <p className="text-xs text-slate-400 mb-1">Active Teams</p>
                <p className="text-xl font-semibold text-white">{stats?.activeTeams || 0}</p>
              </div>
              <div className="text-center p-4 bg-slate-800 rounded-lg">
                <div className="p-2 bg-slate-700 rounded-lg mx-auto mb-3 w-fit">
                  <Calendar className="h-5 w-5 text-white" />
                </div>
                <p className="text-xs text-slate-400 mb-1">Total Games</p>
                <p className="text-xl font-semibold text-white">
                  {stats?.totalGames || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      </div>
    </PageWrapper>
  )
}