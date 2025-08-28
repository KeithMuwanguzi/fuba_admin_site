'use client'

import { useState, useEffect } from 'react'
import { PageWrapper } from '@/components/ui/page-wrapper'
import { StatsCard } from '@/components/ui/stats-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LoadingOverlay } from '@/components/ui/loading-overlay'
import { leaguesApi } from '@/lib/api/leagues'
import type { League, LeagueStats } from '@/types'
import { Search, Filter, Users, Trophy, Target, TrendingUp } from 'lucide-react'

const LeaguesPage = () => {
  const [leagues, setLeagues] = useState<League[]>([])
  const [stats, setStats] = useState<LeagueStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [genderFilter, setGenderFilter] = useState<'All' | 'Men' | 'Women'>('All')

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [leaguesData, statsData] = await Promise.all([
          leaguesApi.getLeagues(),
          leaguesApi.getLeagueStats()
        ])
        setLeagues(leaguesData)
        setStats(statsData)
      } catch (error) {
        console.error('Error fetching leagues data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const filteredLeagues = leagues.filter(league => {
    const matchesSearch = league.LeagueName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         league.NickName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGender = genderFilter === 'All' || league.Gender === genderFilter
    return matchesSearch && matchesGender
  })

  const getGenderBadgeColor = (gender: string) => {
    return gender === 'Men' 
      ? 'bg-blue-50 text-blue-700 border-blue-200' 
      : 'bg-pink-50 text-pink-700 border-pink-200'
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
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Leagues Management</h1>
          <p className="text-sm text-slate-600 mt-1">Manage and monitor league information across all divisions</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input
                  placeholder="Search leagues or nicknames..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 text-sm border-slate-200 focus:border-blue-300 focus:ring-blue-100"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="text-slate-400 h-4 w-4" />
                <div className="flex gap-1">
                  {(['All', 'Men', 'Women'] as const).map((gender) => (
                    <Button
                      key={gender}
                      variant={genderFilter === gender ? "default" : "outline"}
                      size="sm"
                      onClick={() => setGenderFilter(gender)}
                      className={`text-xs px-3 py-1 ${
                        genderFilter === gender 
                          ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700' 
                          : 'text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {gender}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-500">
              {filteredLeagues.length} of {leagues.length} leagues
            </div>
          </div>
        </div>

        {/* Leagues Table */}
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    League
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Gender
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Nickname
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Teams
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-slate-600 uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredLeagues.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                      {searchTerm || genderFilter !== 'All' 
                        ? 'No leagues match your current filters' 
                        : 'No leagues available'}
                    </td>
                  </tr>
                ) : (
                  filteredLeagues.map((league) => (
                    <tr key={league.LeagueID} className="hover:bg-slate-50 transition-colors duration-150">
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-slate-900">
                            {league.LeagueName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge 
                          variant="outline" 
                          className={`text-xs font-medium ${getGenderBadgeColor(league.Gender)}`}
                        >
                          {league.Gender}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-mono text-slate-700 bg-slate-100 px-2 py-1 rounded text-xs">
                          {league.NickName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex flex-col items-center">
                          <span className={`text-sm font-semibold ${
                            league.NumberOfTeams > 0 ? 'text-green-600' : 'text-slate-400'
                          }`}>
                            {league.NumberOfTeams}
                          </span>
                          <span className="text-xs text-slate-500">teams</span>
                        </div>
                      </td>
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
              <div className="text-lg font-semibold text-slate-900">{filteredLeagues.length}</div>
              <div className="text-xs text-slate-600">Displayed Leagues</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-blue-600">
                {filteredLeagues.filter(l => l.Gender === 'Men').length}
              </div>
              <div className="text-xs text-slate-600">Men Leagues</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-pink-600">
                {filteredLeagues.filter(l => l.Gender === 'Women').length}
              </div>
              <div className="text-xs text-slate-600">Women Leagues</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-green-600">
                {filteredLeagues.reduce((sum, l) => sum + l.NumberOfTeams, 0)}
              </div>
              <div className="text-xs text-slate-600">Total Teams</div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}

export default LeaguesPage