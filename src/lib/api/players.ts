/**
 * Players API Service
 */

import { apiClient } from './base'
import type { Player, PlayerFilters, PlayerStats, AddPlayerDto } from '@/types'

export class PlayersApi {
  private readonly basePath = '/dashboard'

  /**
   * Get all players
   */
  async getPlayers(filters?: PlayerFilters): Promise<Player[]> {
    try {
      const queryParams = filters ? {
        ...(filters.teamId && { teamId: filters.teamId.toString() }),
        ...(filters.isActive !== undefined && { isActive: filters.isActive.toString() }),
        ...(filters.search && { search: filters.search }),
        ...(filters.position && { position: filters.position }),
        ...(filters.teamName && { teamName: filters.teamName }),
      } : undefined

      const response = await apiClient.get<Player[]>(`${this.basePath}/players`, queryParams)
      return response
    } catch (error) {
      console.error('Get players error:', error)
      throw error
    }
  }

  /**
   * Get player statistics
   */
  async getPlayerStats(): Promise<PlayerStats> {
    try {
      const players = await this.getPlayers()
      
      // Get unique teams from players
      const uniqueTeams = new Set(players.map(p => p.TeamID))
      
      const stats: PlayerStats = {
        totalPlayers: players.length,
        activePlayers: players.filter(p => p.IsActive).length,
        inactivePlayers: players.filter(p => !p.IsActive).length,
        playersWithPositions: players.filter(p => p.Position && p.Position.trim() !== '').length,
        averagePlayersPerTeam: uniqueTeams.size > 0 
          ? Math.round((players.length / uniqueTeams.size) * 10) / 10 
          : 0
      }
      
      return stats
    } catch (error) {
      console.error('Get player stats error:', error)
      throw error
    }
  }

  /**
   * Get player by ID
   */
  async getPlayer(id: number): Promise<Player> {
    try {
      const response = await apiClient.get<Player>(`${this.basePath}/players/${id}`)
      return response
    } catch (error) {
      console.error('Get player error:', error)
      throw error
    }
  }

  /**
   * Get player by username (for current user lookup)
   */
  async getPlayerByUsername(username: string): Promise<Player | null> {
    try {
      const response = await apiClient.get<Player>(`${this.basePath}/players/by-username/${username}`)
      return response
    } catch (error) {
      console.error('Get player by username error:', error)
      // Return null if player not found instead of throwing
      return null
    }
  }

  /**
   * Create new player
   */
  async createPlayer(player: AddPlayerDto): Promise<Player> {
    try {
      const response = await apiClient.post<Player>(`${this.basePath}/players`, player)
      return response
    } catch (error) {
      console.error('Create player error:', error)
      throw error
    }
  }

  /**
   * Update player
   */
  async updatePlayer(id: number, player: Partial<Omit<Player, 'PlayerID' | 'CreatedAt'>>): Promise<Player> {
    try {
      const response = await apiClient.put<Player>(`${this.basePath}/players/${id}`, player)
      return response
    } catch (error) {
      console.error('Update player error:', error)
      throw error
    }
  }

  /**
   * Delete player
   */
  async deletePlayer(id: number): Promise<void> {
    try {
      await apiClient.delete(`${this.basePath}/players/${id}`)
    } catch (error) {
      console.error('Delete player error:', error)
      throw error
    }
  }

  // Legacy compatibility methods
  async getAll(filters?: PlayerFilters): Promise<Player[]> {
    return this.getPlayers(filters)
  }

  async getById(id: string): Promise<Player> {
    return this.getPlayer(parseInt(id))
  }

  async create(data: AddPlayerDto): Promise<Player> {
    return this.createPlayer(data)
  }

  async update(id: string, data: Partial<Player>): Promise<Player> {
    return this.updatePlayer(parseInt(id), data)
  }

  async delete(id: string): Promise<{ message: string }> {
    await this.deletePlayer(parseInt(id))
    return { message: 'Player deleted successfully' }
  }
}

// Export singleton instance
export const playersApi = new PlayersApi()
