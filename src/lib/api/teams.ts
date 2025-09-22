/**
 * Teams API Service
 */

import { apiClient } from './base'
import type { Team, TeamStats } from '@/types'

export interface TeamFilters {
  leagueId?: number
  isActive?: boolean
  search?: string
  leagueName?: string
}

export class TeamsApi {
  private readonly basePath = '/dashboard'

  /**
   * Get all teams
   */
  async getTeams(filters?: TeamFilters): Promise<Team[]> {
    try {
      const queryParams = filters ? {
        ...(filters.leagueId && { leagueId: filters.leagueId.toString() }),
        ...(filters.isActive !== undefined && { isActive: filters.isActive.toString() }),
        ...(filters.search && { search: filters.search }),
        ...(filters.leagueName && { leagueName: filters.leagueName }),
      } : undefined

      const response = await apiClient.get<Team[]>(`${this.basePath}/teams`, queryParams)
      return response
    } catch (error) {
      console.error('Get teams error:', error)
      throw error
    }
  }

  /**
   * Get team statistics
   */
  async getTeamStats(): Promise<TeamStats> {
    try {
      const teams = await this.getTeams()
      
      // Get unique leagues from teams
      const uniqueLeagues = new Set(teams.map(t => t.LeagueID))
      
      const stats: TeamStats = {
        totalTeams: teams.length,
        activeTeams: teams.filter(t => t.IsActive).length,
        inactiveTeams: teams.filter(t => !t.IsActive).length,
        totalLeagues: uniqueLeagues.size,
        averageTeamsPerLeague: uniqueLeagues.size > 0 
          ? Math.round((teams.length / uniqueLeagues.size) * 10) / 10 
          : 0,
        teamsWithLogos: teams.filter(t => t.TeamLogoUrl && t.TeamLogoUrl.trim() !== '').length
      }
      
      return stats
    } catch (error) {
      console.error('Get team stats error:', error)
      throw error
    }
  }

  /**
   * Get team by ID
   */
  async getTeam(id: number): Promise<Team> {
    try {
      const response = await apiClient.get<Team>(`${this.basePath}/teams/${id}`)
      return response
    } catch (error) {
      console.error('Get team error:', error)
      throw error
    }
  }

  /**
   * Create new team
   */
  async createTeam(team: {
    TeamName: string
    LeagueID: number
    HomeVenue?: string
    IsActive?: boolean
    TeamLogoUrl?: string | null
  }): Promise<Team> {
    try {
      const response = await apiClient.post<Team>(`${this.basePath}/teams`, team)
      return response
    } catch (error) {
      console.error('Create team error:', error)
      throw error
    }
  }

  /**
   * Update team
   */
  async updateTeam(id: number, team: Partial<Omit<Team, 'TeamID' | 'CreatedAt'>>): Promise<Team> {
    try {
      const response = await apiClient.put<Team>(`${this.basePath}/teams/${id}`, team)
      return response
    } catch (error) {
      console.error('Update team error:', error)
      throw error
    }
  }

  /**
   * Delete team
   */
  async deleteTeam(id: number): Promise<void> {
    try {
      await apiClient.delete(`${this.basePath}/teams/${id}`)
    } catch (error) {
      console.error('Delete team error:', error)
      throw error
    }
  }

  /**
   * Get team players
   */
  async getTeamPlayers(teamId: number): Promise<any[]> {
    try {
      // Use the correct endpoint structure: /Dashboard/teams/[id]/players (plural teams)
      const response = await apiClient.get<any[]>(`${this.basePath}/teams/${teamId}/players`)
      return response
    } catch (error) {
      console.error('Get team players error:', error)
      throw error
    }
  }

  // Legacy compatibility methods
  async getAll(filters?: TeamFilters): Promise<Team[]> {
    return this.getTeams(filters)
  }

  async getById(id: string): Promise<Team> {
    return this.getTeam(parseInt(id))
  }

  async create(data: Omit<Team, 'TeamID' | 'CreatedAt'>): Promise<Team> {
    return this.createTeam(data)
  }

  async update(id: string, data: Partial<Team>): Promise<Team> {
    return this.updateTeam(parseInt(id), data)
  }

  async delete(id: string): Promise<{ message: string }> {
    await this.deleteTeam(parseInt(id))
    return { message: 'Team deleted successfully' }
  }

  async getPlayers(teamId: string): Promise<any[]> {
    return this.getTeamPlayers(parseInt(teamId))
  }
}

// Export singleton instance
export const teamsApi = new TeamsApi()
