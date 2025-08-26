/**
 * Games API Service
 */

import { apiClient } from './base'

export interface Game {
  id: string
  homeTeamId: string
  awayTeamId: string
  homeTeamName?: string
  awayTeamName?: string
  date: string
  venue: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  homeScore?: number
  awayScore?: number
  season: string
  round?: number
  createdAt: string
  updatedAt: string
}

export interface GameFilters {
  status?: string
  season?: string
  teamId?: string
  dateFrom?: string
  dateTo?: string
}

export class GamesApi {
  private readonly basePath = '/games'

  /**
   * Get all games
   */
  async getAll(filters?: GameFilters): Promise<Game[]> {
    try {
      const response = await apiClient.get<Game[]>(this.basePath)
      return response
    } catch (error) {
      console.error('Get games error:', error)
      throw error
    }
  }

  /**
   * Get game by ID
   */
  async getById(id: string): Promise<Game> {
    try {
      const response = await apiClient.get<Game>(`${this.basePath}/${id}`)
      return response
    } catch (error) {
      console.error('Get game error:', error)
      throw error
    }
  }

  /**
   * Create new game
   */
  async create(data: Omit<Game, 'id' | 'createdAt' | 'updatedAt'>): Promise<Game> {
    try {
      const response = await apiClient.post<Game>(this.basePath, data)
      return response
    } catch (error) {
      console.error('Create game error:', error)
      throw error
    }
  }

  /**
   * Update game
   */
  async update(id: string, data: Partial<Game>): Promise<Game> {
    try {
      const response = await apiClient.put<Game>(`${this.basePath}/${id}`, data)
      return response
    } catch (error) {
      console.error('Update game error:', error)
      throw error
    }
  }

  /**
   * Delete game
   */
  async delete(id: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete<{ message: string }>(`${this.basePath}/${id}`)
      return response
    } catch (error) {
      console.error('Delete game error:', error)
      throw error
    }
  }

  /**
   * Update game score
   */
  async updateScore(id: string, scores: { homeScore: number; awayScore: number }): Promise<Game> {
    try {
      const response = await apiClient.put<Game>(`${this.basePath}/${id}/score`, scores)
      return response
    } catch (error) {
      console.error('Update game score error:', error)
      throw error
    }
  }

  /**
   * Update game status
   */
  async updateStatus(id: string, status: Game['status']): Promise<Game> {
    try {
      const response = await apiClient.put<Game>(`${this.basePath}/${id}/status`, { status })
      return response
    } catch (error) {
      console.error('Update game status error:', error)
      throw error
    }
  }
}

// Export singleton instance
export const gamesApi = new GamesApi()
