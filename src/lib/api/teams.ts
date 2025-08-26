/**
 * Teams API Service
 */

import { apiClient } from './base'

export interface Team {
  id: string
  name: string
  shortName: string
  logo?: string
  city: string
  founded: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface TeamFilters {
  id?: string
  isActive?: boolean
  search?: string
}

export class TeamsApi {
  private readonly basePath = '/teams'

  /**
   * Get all teams
   */
  async getAll(filters?: TeamFilters): Promise<Team[]> {
    try {
      const response = await apiClient.get<Team[]>(this.basePath)
      return response
    } catch (error) {
      console.error('Get teams error:', error)
      throw error
    }
  }

  /**
   * Get team by ID
   */
  async getById(id: string): Promise<Team> {
    try {
      const response = await apiClient.get<Team>(`${this.basePath}/${id}`)
      return response
    } catch (error) {
      console.error('Get team error:', error)
      throw error
    }
  }

  /**
   * Create new team
   */
  async create(data: Omit<Team, 'id' | 'createdAt' | 'updatedAt'>): Promise<Team> {
    try {
      const response = await apiClient.post<Team>(this.basePath, data)
      return response
    } catch (error) {
      console.error('Create team error:', error)
      throw error
    }
  }

  /**
   * Update team
   */
  async update(id: string, data: Partial<Team>): Promise<Team> {
    try {
      const response = await apiClient.put<Team>(`${this.basePath}/${id}`, data)
      return response
    } catch (error) {
      console.error('Update team error:', error)
      throw error
    }
  }

  /**
   * Delete team
   */
  async delete(id: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete<{ message: string }>(`${this.basePath}/${id}`)
      return response
    } catch (error) {
      console.error('Delete team error:', error)
      throw error
    }
  }

  /**
   * Get team players
   */
  async getPlayers(teamId: string): Promise<any[]> {
    try {
      const response = await apiClient.get<any[]>(`${this.basePath}/${teamId}/players`)
      return response
    } catch (error) {
      console.error('Get team players error:', error)
      throw error
    }
  }
}

// Export singleton instance
export const teamsApi = new TeamsApi()
