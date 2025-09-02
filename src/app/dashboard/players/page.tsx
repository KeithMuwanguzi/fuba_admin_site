'use client'

import { useState, useEffect } from 'react'
import { PageWrapper } from '@/components/ui/page-wrapper'
import { StatsCard } from '@/components/ui/stats-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LoadingOverlay } from '@/components/ui/loading-overlay'
import { playersApi } from '@/lib/api/players'
import { teamsApi } from '@/lib/api/teams'
import type { Player, PlayerStats, Team } from '@/types'
import { Search, Filter, Users, User, Calendar, Hash, Ruler, Weight, Plus } from 'lucide-react'
import { NewPlayerDialog } from '@/components/players/NewPlayerDialog'
import { useAuth } from '@/providers/auth-provider'

const PlayersPage = () => {
  const { user, permissions } = useAuth()
  const [players, setPlayers] = useState<Player[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [stats, setStats] = useState<PlayerStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All')
  const [teamFilter, setTeamFilter] = useState<string | number>('All')
  const [positionFilter, setPositionFilter] = useState<string>('All')
  const [showNewPlayerDialog, setShowNewPlayerDialog] = useState(false)

  // Check if current user is a Player role
  const isPlayerRole = permissions.getNormalizedRole() === 'player'
  const [userTeamId, setUserTeamId] = useState<number | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        let filters = teamFilter !== 'All' ? { teamId: teamFilter as number } : undefined
        let currentUserTeamId = userTeamId
        
        // For Player role, find their team by matching user ID or username/email
        if (isPlayerRole && user && !userTeamId) {
          // First, get all players to find the current user's team
          const allPlayers = await playersApi.getPlayers()
          
          // Try to find the current user in the players list
          const currentUserPlayer = allPlayers.find(player => 
            // Match by UserID if available
            (player.UserID && player.UserID === user.id) ||
            // Fallback to username match
            (player.Username === user.username) ||
            // Fallback to email match
            (player.Email === user.email)
          )
          
          if (currentUserPlayer) {
            console.log('Found current user player:', currentUserPlayer)
            currentUserTeamId = currentUserPlayer.TeamID
            setUserTeamId(currentUserTeamId)
            setTeamFilter(currentUserTeamId) // Set the team filter to user's team
          } else {
            console.log('Current user not found in players list')
          }
        }
        
        // Apply team filtering for Player role
        if (isPlayerRole && currentUserTeamId) {
          filters = { teamId: currentUserTeamId }
        }
        
        const [playersData, teamsData, statsData] = await Promise.all([
          playersApi.getPlayers(filters),
          teamsApi.getTeams(),
          playersApi.getPlayerStats()
        ])
        setPlayers(playersData)
        setTeams(teamsData)
        setStats(statsData)
      } catch (error) {
        console.error('Error fetching players data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [teamFilter, isPlayerRole, user, userTeamId])

  const handlePlayerCreated = async () => {
    // Refetch players and stats from the API to get the most up-to-date data
    try {
      // For Player role, filter by their team only
      let filters = teamFilter !== 'All' ? { teamId: teamFilter as number } : undefined
      if (isPlayerRole && userTeamId) {
        filters = { teamId: userTeamId }
      }
      
      const [playersData, statsData] = await Promise.all([
        playersApi.getPlayers(filters),
        playersApi.getPlayerStats()
      ])
      setPlayers(playersData)
      setStats(statsData)
    } catch (error) {
      console.error('Error refetching players data:', error)
    }
  }

  // Get unique positions for filter
  const uniquePositions = Array.from(new Set(players.map(p => p.Position).filter(Boolean))).sort()

  const filteredPlayers = players.filter(player => {
    const matchesSearch = player.FirstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         player.LastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         player.Username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (player.TeamName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (player.Position || '').toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'All' || 
                         (statusFilter === 'Active' && player.IsActive) ||
                         (statusFilter === 'Inactive' && !player.IsActive)
    
    const matchesTeam = teamFilter === 'All' || player.TeamID === teamFilter
    
    const matchesPosition = positionFilter === 'All' || player.Position === positionFilter
    
    return matchesSearch && matchesStatus && matchesTeam && matchesPosition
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

  const formatHeight = (height: number | null | undefined) => {
    if (!height) return 'N/A'
    return `${height} cm`
  }

  const formatWeight = (weight: number | null | undefined) => {
    if (!weight) return 'N/A'
    return `${weight} kg`
  }

  const getPlayerAge = (dob: string | null | undefined) => {
    if (!dob) return 'N/A'
    const today = new Date()
    const birthDate = new Date(dob)
    const age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1
    }
    return age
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
            <h1 className="text-2xl font-semibold text-slate-900">
              {isPlayerRole ? 'My Team Players' : 'Players Management'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {isPlayerRole 
                ? 'View your team members and statistics' 
                : 'Manage player information, teams, and statistics'
              }
            </p>
          </div>
          {!isPlayerRole && (
            <Button
              onClick={() => setShowNewPlayerDialog(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New Player
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input
                  placeholder="Search players, teams, or positions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 text-xs border-slate-200 focus:border-blue-300 focus:ring-blue-100"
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

                {/* Team Filter - Hidden for Player role */}
                {!isPlayerRole && (
                  <select
                    value={teamFilter}
                    onChange={(e) => setTeamFilter(e.target.value === 'All' ? 'All' : parseInt(e.target.value))}
                    className="text-xs px-3 py-1 border border-slate-200 rounded-md bg-white text-slate-600 focus:border-blue-300 focus:ring-blue-100"
                  >
                    <option value="All">All Teams</option>
                    {teams
                      .sort((a, b) => a.TeamName.localeCompare(b.TeamName))
                      .map((team) => (
                      <option key={team.TeamID} value={team.TeamID}>
                        {team.TeamName}
                      </option>
                    ))}
                  </select>
                )}

                {/* Position Filter */}
                <select
                  value={positionFilter}
                  onChange={(e) => setPositionFilter(e.target.value)}
                  className="text-xs px-3 py-1 border border-slate-200 rounded-md bg-white text-slate-600 focus:border-blue-300 focus:ring-blue-100"
                >
                  <option value="All">All Positions</option>
                  {uniquePositions.map((position) => (
                    <option key={position} value={position || ''}>
                      {position}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="text-xs text-slate-500">
              {filteredPlayers.length} of {players.length} players
            </div>
          </div>
        </div>

        {/* Players Table */}
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Player
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Team
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Position
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Jersey #
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Age
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Height/Weight
                  </th>
                  {!isPlayerRole && (
                    <th className="text-right px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredPlayers.length === 0 ? (
                  <tr>
                    <td colSpan={isPlayerRole ? 6 : 7} className="px-4 py-8 text-center text-sm text-slate-500">
                      {searchTerm || statusFilter !== 'All' || teamFilter !== 'All' || positionFilter !== 'All'
                        ? 'No players match your current filters' 
                        : 'No players available'}
                    </td>
                  </tr>
                ) : (
                  filteredPlayers.map((player) => (
                    <tr key={player.PlayerID} className="hover:bg-slate-50 transition-colors duration-150">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                            <User className="w-4 h-4 text-slate-400" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-slate-900">
                              {player.DisplayName}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              @{player.Username}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-slate-700">
                          {player.TeamName || 'No Team'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-slate-700">
                          {player.Position || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-xs font-mono text-slate-700">
                          {player.JerseyNumber || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-xs text-slate-700">
                          {getPlayerAge(player.DOB)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex flex-col text-xs text-slate-600">
                          <span>{formatHeight(player.HeightCM)}</span>
                          <span>{formatWeight(player.WeightKG)}</span>
                        </div>
                      </td>
                                             
                        {!isPlayerRole && (
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-xs px-2 py-1 h-7 text-slate-600 border-slate-200 hover:bg-slate-50"
                              >
                                View
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-xs px-2 py-1 h-7 text-blue-600 border-blue-200 hover:bg-blue-50"
                              >
                                Edit
                              </Button>
                            </div>
                          </td>
                        )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Footer */}
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-lg font-semibold text-slate-900">{filteredPlayers.length}</div>
              <div className="text-xs text-slate-600">Displayed Players</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-green-600">
                {filteredPlayers.length}
              </div>
              <div className="text-xs text-slate-600">Active Players</div>
            </div>
            
            <div>
              <div className="text-lg font-semibold text-blue-600">
                {new Set(filteredPlayers.map(p => p.TeamID)).size}
              </div>
              <div className="text-xs text-slate-600">Teams</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-purple-600">
                {new Set(filteredPlayers.map(p => p.Position).filter(Boolean)).size}
              </div>
              <div className="text-xs text-slate-600">Positions</div>
            </div>
          </div>
        </div>

        {/* New Player Dialog - Hidden for Player role */}
        {!isPlayerRole && (
          <NewPlayerDialog
            open={showNewPlayerDialog}
            onOpenChange={setShowNewPlayerDialog}
            teams={teams}
            onPlayerCreated={handlePlayerCreated}
          />
        )}
      </div>
    </PageWrapper>
  )
}

export default PlayersPage