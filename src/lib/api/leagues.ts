/**
 * Leagues API Service
 */

import { apiClient } from './base'
import type { League, LeagueStats } from '@/types'

export interface LeagueFilters {
  gender?: 'Men' | 'Women'
  search?: string
  leagueName?: string
}

export class LeaguesApi {
  private readonly basePath = '/dashboard'

  /**
   * Get all leagues
   */
  async getLeagues(filters?: LeagueFilters): Promise<League[]> {
    try {
      const queryParams = filters ? {
        ...(filters.gender && { gender: filters.gender }),
        ...(filters.search && { search: filters.search }),
        ...(filters.leagueName && { leagueName: filters.leagueName }),
      } : undefined
      
      const response = await apiClient.get<League[]>(`${this.basePath}/leagues`, queryParams)
      return response
    } catch (error) {
      console.error('Get leagues error:', error)
      throw error
    }
  }

  /**
   * Get league statistics
   */
  async getLeagueStats(): Promise<LeagueStats> {
    try {
      const leagues = await this.getLeagues()
      
      const stats: LeagueStats = {
        totalLeagues: leagues.length,
        menLeagues: leagues.filter(l => l.Gender === 'Men').length,
        womenLeagues: leagues.filter(l => l.Gender === 'Women').length,
        totalTeams: leagues.reduce((sum, l) => sum + l.NumberOfTeams, 0),
        averageTeamsPerLeague: leagues.length > 0 
          ? Math.round((leagues.reduce((sum, l) => sum + l.NumberOfTeams, 0) / leagues.length) * 10) / 10 
          : 0
      }
      
      return stats
    } catch (error) {
      console.error('Get league stats error:', error)
      throw error
    }
  }

  /**
   * Get league by ID
   */
  async getLeague(id: number): Promise<League> {
    try {
      const response = await apiClient.get<League>(`${this.basePath}/leagues/${id}`)
      return response
    } catch (error) {
      console.error('Get league error:', error)
      throw error
    }
  }

  /**
   * Create new league
   */
  async createLeague(league: Omit<League, 'LeagueID'>): Promise<League> {
    try {
      const response = await apiClient.post<League>(`${this.basePath}/leagues`, league)
      return response
    } catch (error) {
      console.error('Create league error:', error)
      throw error
    }
  }

  /**
   * Update league
   */
  async updateLeague(id: number, league: Partial<Omit<League, 'LeagueID'>>): Promise<League> {
    try {
      const response = await apiClient.put<League>(`${this.basePath}/leagues/${id}`, league)
      return response
    } catch (error) {
      console.error('Update league error:', error)
      throw error
    }
  }

  /**
   * Delete league
   */
  async deleteLeague(id: number): Promise<void> {
    try {
      await apiClient.delete(`${this.basePath}/leagues/${id}`)
    } catch (error) {
      console.error('Delete league error:', error)
      throw error
    }
  }
}

// Export singleton instance
export const leaguesApi = new LeaguesApi()
