'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { PageWrapper } from '@/components/ui/page-wrapper'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { LoadingOverlay } from '@/components/ui/loading-overlay'
import { TeamLogo } from '@/components/ui/team-logo'
import { EditTeamDialog } from '@/components/teams/EditTeamDialog'
import { teamsApi } from '@/lib/api/teams'
import { leaguesApi } from '@/lib/api/leagues'
import type { Team, League } from '@/types'
import { ArrowLeft, Edit, Calendar, MapPin, Trophy, Users } from 'lucide-react'

interface TeamDetailsPageProps {
  params: {
    id: string
  }
}

const TeamDetailsPage = ({ params }: TeamDetailsPageProps) => {
  const router = useRouter()
  const [team, setTeam] = useState<Team | null>(null)
  const [leagues, setLeagues] = useState<League[]>([])
  const [loading, setLoading] = useState(true)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [players, setPlayers] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        const teamId = parseInt(params.id)
        let teamData;
        
        // Try to get team from sessionStorage first
        try {
          const storedTeam = sessionStorage.getItem('currentTeam');
          if (storedTeam) {
            const parsedTeam = JSON.parse(storedTeam);
            // Make sure it's the correct team
            if (parsedTeam && parsedTeam.TeamID === teamId) {
              teamData = parsedTeam;
            }
          }
        } catch (e) {
          console.error('Error parsing stored team data:', e);
        }
        
        // If team not found in sessionStorage, fetch from API
        if (!teamData) {
          try {
            teamData = await teamsApi.getTeam(teamId);
          } catch (teamError) {
            console.error('Error fetching team:', teamError);
          }
        }
        
        // Get leagues and players
        const [leaguesData, playersData] = await Promise.all([
          leaguesApi.getLeagues(),
          teamsApi.getTeamPlayers(teamId)
        ])
        
        if (teamData) {
          setTeam(teamData)
        } else {
          // If no team data is available, show the "Team not found" message
          setTeam(null)
        }
        
        setLeagues(leaguesData)
        setPlayers(playersData)
      } catch (error) {
        console.error('Error fetching team data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params.id])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleTeamUpdated = async () => {
    try {
      setLoading(true)
      // Always fetch fresh data after an update
      const teamId = parseInt(params.id)
      const updatedTeam = await teamsApi.getTeam(teamId)
      setTeam(updatedTeam)
    } catch (error) {
      console.error('Error fetching updated team data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <PageWrapper>
        <LoadingOverlay isLoading={loading} />
      </PageWrapper>
    )
  }

  if (!team) {
    return (
      <PageWrapper>
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-slate-700">Team not found</h2>
          <p className="text-slate-500 mt-2">The team you are looking for does not exist or has been deleted.</p>
          <Button 
            className="mt-6" 
            onClick={() => router.push('/dashboard/teams')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Teams
          </Button>
        </div>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => router.push('/dashboard/teams')}
              className="border-slate-200"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-semibold text-slate-900">Team Details</h1>
          </div>
          <Button
            onClick={() => setShowEditDialog(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Team
          </Button>
        </div>

        {/* Team Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Team Info Card */}
          <Card className="col-span-1 lg:col-span-2 p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-shrink-0">
                <TeamLogo 
                  logoUrl={team.TeamLogoUrl} 
                  teamName={team.TeamName} 
                  size="xl" 
                />
              </div>
              <div className="space-y-4 flex-grow">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{team.TeamName}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Trophy className="w-4 h-4 text-amber-500" />
                    <span className="text-sm text-slate-600">{team.LeagueName}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-700">{team.HomeVenue}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-700">Created on {formatDate(team.CreatedAt)}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Badge 
                    variant="outline" 
                    className={`text-xs font-medium ${
                      team.IsActive 
                        ? 'bg-green-50 text-green-700 border-green-200' 
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {team.IsActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          {/* Team Stats Card */}
          <Card className="col-span-1 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Team Statistics</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-slate-600">Players</span>
                </div>
                <span className="font-semibold text-slate-900">{players.length}</span>
              </div>
              
              {/* Add more stats here as needed */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-slate-600">Home Venue</span>
                </div>
                <span className="font-semibold text-slate-900">{team.HomeVenue}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span className="text-sm text-slate-600">League</span>
                </div>
                <span className="font-semibold text-slate-900">{team.LeagueName}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Players List */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Team Players</h3>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => router.push(`/dashboard/players?teamId=${team.TeamID}`)}
              className="border-slate-200"
            >
              View All Players
            </Button>
          </div>
          
          {players.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No players found for this team.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                      Name
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                      Position
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                      Jersey #
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {players.slice(0, 5).map((player) => (
                    <tr key={player.PlayerID} className="hover:bg-slate-50 transition-colors duration-150">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-slate-900">
                              {player.FirstName} {player.LastName}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-slate-700">
                          {player.Position || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-sm text-slate-700">
                          {player.JerseyNumber || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge 
                          variant="outline" 
                          className={`text-xs font-medium ${
                            player.IsActive 
                              ? 'bg-green-50 text-green-700 border-green-200' 
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {player.IsActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {players.length > 5 && (
                <div className="text-center mt-4">
                  <Button 
                    variant="link" 
                    onClick={() => router.push(`/dashboard/players?teamId=${team.TeamID}`)}
                  >
                    View all {players.length} players
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Edit Team Dialog */}
        {showEditDialog && team && (
          <EditTeamDialog
            open={showEditDialog}
            onOpenChange={setShowEditDialog}
            team={team}
            leagues={leagues}
            onTeamUpdated={handleTeamUpdated}
          />
        )}
      </div>
    </PageWrapper>
  )
}

export default TeamDetailsPage
