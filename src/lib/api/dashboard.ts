/**
 * Dashboard API Service
 */

import { apiClient } from './base'

// Dashboard specific types - matching backend response format
export interface DashboardStats {
  TotalPlayers: number
  TotalTeams: number
  TotalUsers: number
  UpcomingGames: number
  LiveGames: number
  GamesOfTheWeek: number
  CompletedGames: number
  ActiveTeams: number
  TotalGames: number
}

export interface ActivityItem {
  id: string
  type: 'game' | 'player' | 'team' | 'contract'
  title: string
  description: string
  timestamp: string
  status?: string
}

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'error'
  uptime: number
  version: string
  lastBackup: string
  activeUsers: number
}

export class DashboardApi {
  private readonly basePath = '/dashboard'

  /**
   * Get dashboard statistics
   */
  async getStats(filters?: { teamId?: string; dateRange?: string }): Promise<DashboardStats> {
    try {
      const response = await apiClient.get<DashboardStats>(`${this.basePath}/stats`, filters)
      return response
    } catch (error) {
      console.error('Get dashboard stats error:', error)
      throw error
    }
  }

  /**
   * Get recent activity
   */
  async getRecentActivity(limit: number = 10): Promise<ActivityItem[]> {
    try {
      const response = await apiClient.get<ActivityItem[]>(`${this.basePath}/activity`, { 
        limit: limit.toString() 
      })
      return response
    } catch (error) {
      console.error('Get recent activity error:', error)
      throw error
    }
  }

  /**
   * Get system health (for super admin)
   */
  async getSystemHealth(): Promise<SystemHealth> {
    try {
      const response = await apiClient.get<SystemHealth>(`${this.basePath}/system-health`)
      return response
    } catch (error) {
      console.error('Get system health error:', error)
      throw error
    }
  }

  /**
   * Get analytics data
   */
  async getAnalytics(params: {
    metric: string
    period: 'day' | 'week' | 'month' | 'year'
    startDate?: string
    endDate?: string
  }): Promise<any[]> {
    try {
      const response = await apiClient.get<any[]>(`${this.basePath}/analytics`, {
        metric: params.metric,
        period: params.period,
        ...(params.startDate && { startDate: params.startDate }),
        ...(params.endDate && { endDate: params.endDate }),
      })
      return response
    } catch (error) {
      console.error('Get analytics error:', error)
      throw error
    }
  }

  /**
   * Get dashboard widgets configuration
   */
  async getWidgets(): Promise<any[]> {
    try {
      const response = await apiClient.get<any[]>(`${this.basePath}/widgets`)
      return response
    } catch (error) {
      console.error('Get widgets error:', error)
      throw error
    }
  }
}

// Export singleton instance
export const dashboardApi = new DashboardApi()
