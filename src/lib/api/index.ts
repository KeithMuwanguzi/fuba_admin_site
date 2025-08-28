/**
 * Main API exports
 * 
 * This file provides a centralized way to import all API services
 * and utilities from a single location.
 */

import { authApi } from './auth'
import { dashboardApi } from './dashboard'
import { gamesApi } from './games'
import { leaguesApi } from './leagues'
import { playersApi } from './players'
import { teamsApi } from './teams'

// Base API client and utilities
export { apiClient, ApiClient, ApiError } from './base'
export type { ApiResponse, ApiConfig } from './base'

// Authentication API
export { authApi, AuthApi } from './auth'

// Dashboard API
export { dashboardApi, DashboardApi } from './dashboard'
export type { DashboardStats, ActivityItem, SystemHealth } from './dashboard'

// Players API
export { playersApi, PlayersApi } from './players'
export type { Player, PlayerFilters } from './players'

// Teams API
export { teamsApi, TeamsApi } from './teams'
export type { TeamFilters } from './teams'

// Games API
export { gamesApi, GamesApi } from './games'
export type { Game, GameFilters } from './games'

// Leagues API
export { leaguesApi, LeaguesApi } from './leagues'
export type { LeagueFilters } from './leagues'

// Legacy compatibility - for existing code that might reference these
export const playerService = playersApi
export const teamService = teamsApi
export const gameService = gamesApi
export const adminService = authApi

// Simple helper functions for common operations
export const api = {
  auth: authApi,
  dashboard: dashboardApi,
  players: playersApi,
  teams: teamsApi,
  games: gamesApi,
  leagues: leaguesApi,
}

// Utility functions for common API patterns
export const useApi = () => api

// For backwards compatibility with existing hooks pattern
export const useAuthenticate = () => ({
  mutateAsync: async (credentials: { email: string; password: string }) => {
    return await authApi.login(credentials)
  }
})

export const useLogout = () => ({
  mutateAsync: async (username: string) => {
    return await authApi.logout(username)
  }
})

// Export all types from the main types file
export type * from '@/types'
