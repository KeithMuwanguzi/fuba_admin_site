'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { PageWrapper } from '@/components/ui/page-wrapper'
import { StatsCard } from '@/components/ui/stats-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LoadingOverlay } from '@/components/ui/loading-overlay'
import { TeamLogo } from '@/components/ui/team-logo'
import { teamsApi } from '@/lib/api/teams'
import { leaguesApi } from '@/lib/api/leagues'

import type { Team, TeamStats, League } from '@/types'
import { Search, Filter, Users, Shield, MapPin, Calendar, Image, Building, Plus } from 'lucide-react'
import { NewTeamDialog } from '@/components/teams/NewTeamDialog'

const TeamsPage = () => {
  const router = useRouter()

  const [teams, setTeams] = useState<Team[]>([])
  const [leagues, setLeagues] = useState<League[]>([])
  const [stats, setStats] = useState<TeamStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All')
  const [leagueFilter, setLeagueFilter] = useState<string | number>('All')
  const [showNewTeamDialog, setShowNewTeamDialog] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const filters = leagueFilter !== 'All' ? { leagueId: leagueFilter as number } : undefined
        const [teamsData, leaguesData, statsData] = await Promise.all([
          teamsApi.getTeams(filters),
          leaguesApi.getLeagues(),
          teamsApi.getTeamStats()
        ])
        setTeams(teamsData)
        setLeagues(leaguesData)
        setStats(statsData)
      } catch (error) {
        console.error('Error fetching teams data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [leagueFilter])

  const handleTeamCreated = async () => {
    // Refetch teams and stats from the API to get the most up-to-date data
    try {
      const filters = leagueFilter !== 'All' ? { leagueId: leagueFilter as number } : undefined
      const [teamsData, statsData] = await Promise.all([
        teamsApi.getTeams(filters),
        teamsApi.getTeamStats()
      ])
      setTeams(teamsData)
      setStats(statsData)
    } catch (error) {
      console.error('Error refetching teams data:', error)
    }
  }

  const filteredTeams = teams.filter(team => {
    const matchesSearch = team.TeamName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.LeagueName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.HomeVenue.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'All' || 
                         (statusFilter === 'Active' && team.IsActive) ||
                         (statusFilter === 'Inactive' && !team.IsActive)
    
    const matchesLeague = leagueFilter === 'All' || team.LeagueID === leagueFilter
    
    return matchesSearch && matchesStatus && matchesLeague
  })

  const getStatusBadgeColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-50 text-green-700 border-green-200' 
      : 'bg-red-50 text-red-700 border-red-200'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <PageWrapper>
        <LoadingOverlay isLoading={loading} />
      </PageWrapper>
    )
  }

  return (
    <PageWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Teams Management</h1>
            <p className="text-sm text-slate-600 mt-1">Manage team information, venues, and league assignments</p>
          </div>
          <Button
            onClick={() => setShowNewTeamDialog(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New Team
          </Button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input
                  placeholder="Search teams, leagues, or venues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 text-sm border-slate-200 focus:border-blue-300 focus:ring-blue-100"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Filter className="text-slate-400 h-4 w-4" />
                
                {/* Status Filter */}
                <div className="flex gap-1">
                  {(['All', 'Active', 'Inactive'] as const).map((status) => (
                    <Button
                      key={status}
                      variant={statusFilter === status ? "default" : "outline"}
                      size="sm"
                      onClick={() => setStatusFilter(status)}
                      className={`text-xs px-3 py-1 ${
                        statusFilter === status 
                          ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700' 
                          : 'text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {status}
                    </Button>
                  ))}
                </div>

                {/* League Filter */}
                <select
                  value={leagueFilter}
                  onChange={(e) => setLeagueFilter(e.target.value === 'All' ? 'All' : parseInt(e.target.value))}
                  className="text-xs px-3 py-1 border border-slate-200 rounded-md bg-white text-slate-600 focus:border-blue-300 focus:ring-blue-100"
                >
                  <option value="All">All Leagues</option>
                  {leagues
                    .sort((a, b) => a.LeagueName.localeCompare(b.LeagueName))
                    .map((league) => (
                    <option key={league.LeagueID} value={league.LeagueID}>
                      {league.LeagueName} ({league.NickName})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="text-xs text-slate-500">
              {filteredTeams.length} of {teams.length} teams
            </div>
          </div>
        </div>

        {/* Teams Table */}
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Team
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    League
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Home Venue
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Status
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Created
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTeams.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                      {searchTerm || statusFilter !== 'All' || leagueFilter !== 'All'
                        ? 'No teams match your current filters' 
                        : 'No teams available'}
                    </td>
                  </tr>
                ) : (
                  filteredTeams.map((team) => (
                    <tr key={team.TeamID} className="hover:bg-slate-50 transition-colors duration-150">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <TeamLogo 
                            logoUrl={team.TeamLogoUrl} 
                            teamName={team.TeamName} 
                            size="sm" 
                          />
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-slate-900">
                              {team.TeamName}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-slate-900">
                            {team.LeagueName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span className="text-sm text-slate-700">
                            {team.HomeVenue}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge 
                          variant="outline" 
                          className={`text-xs font-medium ${getStatusBadgeColor(team.IsActive)}`}
                        >
                          {team.IsActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex flex-col items-center">
                          <div className="flex items-center gap-1">
                            <Calendar className="hidden 2xl:block w-3 h-3 text-slate-400" />
                            <span className="text-[10px] 2xl:text-xs text-slate-600">
                              {formatDate(team.CreatedAt)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs px-2 py-1 h-7 text-slate-600 border-slate-200 hover:bg-slate-50"
                            onClick={() => {
                              // Store the current team in sessionStorage before navigating
                              sessionStorage.setItem('currentTeam', JSON.stringify(team));
                              router.push(`/dashboard/teams/${team.TeamID}`);
                            }}
                          >
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs px-2 py-1 h-7 text-blue-600 border-blue-200 hover:bg-blue-50"
                            onClick={() => {
                              // Store the current team in sessionStorage before navigating
                              sessionStorage.setItem('currentTeam', JSON.stringify(team));
                              router.push(`/dashboard/teams/${team.TeamID}`);
                            }}
                          >
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Footer */}
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <div className="text-lg font-semibold text-slate-900">{filteredTeams.length}</div>
              <div className="text-xs text-slate-600">Displayed Teams</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-green-600">
                {filteredTeams.filter(t => t.IsActive).length}
              </div>
              <div className="text-xs text-slate-600">Active Teams</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-red-600">
                {filteredTeams.filter(t => !t.IsActive).length}
              </div>
              <div className="text-xs text-slate-600">Inactive Teams</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-blue-600">
                {new Set(filteredTeams.map(t => t.LeagueID)).size}
              </div>
              <div className="text-xs text-slate-600">Leagues</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-purple-600">
                {new Set(filteredTeams.map(t => t.HomeVenue)).size}
              </div>
              <div className="text-xs text-slate-600">Venues</div>
            </div>
          </div>
        </div>

        {/* New Team Dialog */}
        <NewTeamDialog
          open={showNewTeamDialog}
          onOpenChange={setShowNewTeamDialog}
          leagues={leagues}
          onTeamCreated={handleTeamCreated}
        />
      </div>
    </PageWrapper>
  )
}

export default TeamsPage