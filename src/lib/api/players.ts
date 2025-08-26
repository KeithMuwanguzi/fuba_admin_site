/**
 * Players API Service
 */

import { apiClient } from './base'

export interface Player {
  id: string
  name: string
  email: string
  position: string
  teamId: string
  teamName?: string
  jerseyNumber: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface PlayerFilters {
  team?: string
  position?: string
  isActive?: boolean
  search?: string
}

export class PlayersApi {
  private readonly basePath = '/players'

  /**
   * Get all players
   */
  async getAll(filters?: PlayerFilters): Promise<Player[]> {
    try {
      const response = await apiClient.get<Player[]>(this.basePath)
      return response
    } catch (error) {
      console.error('Get players error:', error)
      throw error
    }
  }

  /**
   * Get player by ID
   */
  async getById(id: string): Promise<Player> {
    try {
      const response = await apiClient.get<Player>(`${this.basePath}/${id}`)
      return response
    } catch (error) {
      console.error('Get player error:', error)
      throw error
    }
  }

  /**
   * Create new player
   */
  async create(data: Omit<Player, 'id' | 'createdAt' | 'updatedAt'>): Promise<Player> {
    try {
      const response = await apiClient.post<Player>(this.basePath, data)
      return response
    } catch (error) {
      console.error('Create player error:', error)
      throw error
    }
  }

  /**
   * Update player
   */
  async update(id: string, data: Partial<Player>): Promise<Player> {
    try {
      const response = await apiClient.put<Player>(`${this.basePath}/${id}`, data)
      return response
    } catch (error) {
      console.error('Update player error:', error)
      throw error
    }
  }

  /**
   * Delete player
   */
  async delete(id: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete<{ message: string }>(`${this.basePath}/${id}`)
      return response
    } catch (error) {
      console.error('Delete player error:', error)
      throw error
    }
  }
}

// Export singleton instance
export const playersApi = new PlayersApi()
