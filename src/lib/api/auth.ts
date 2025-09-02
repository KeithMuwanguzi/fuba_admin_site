/**
 * Authentication API Service
 */

import { apiClient } from './base'
import { LoginRequest, LoginResponse, Employee } from '@/types'

export class AuthApi {
  private readonly basePath = '/auth'

  /**
   * Login user
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await apiClient.post<LoginResponse>(`${this.basePath}/login`, credentials)

      // Check if login was successful (Token should not be null)
      if (response.Token === null) {
        // Create a proper error with the API's message
        const error = new Error(response.Message || 'Login failed')
        error.name = 'AuthenticationError'
        throw error
      }
      
      console.log(response)
      return response
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  /**
   * Logout user
   */
  async logout(username: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.post<{ message: string }>(`${this.basePath}/logout`, { username })
      return response
    } catch (error) {
      console.error('Logout error:', error)
      throw error
    }
  }

  /**
   * Refresh token (if needed in the future)
   */
  async refreshToken(): Promise<{ token: string }> {
    try {
      const response = await apiClient.post<{ token: string }>(`${this.basePath}/refresh`)
      return response
    } catch (error) {
      console.error('Token refresh error:', error)
      throw error
    }
  }

  /**
   * Get current user profile (if needed)
   */
  async getProfile(): Promise<Employee> {
    try {
      const response = await apiClient.get<Employee>(`${this.basePath}/profile`)
      return response
    } catch (error) {
      console.error('Get profile error:', error)
      throw error
    }
  }

  /**
   * Change password (if needed)
   */
  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> {
    try {
      const response = await apiClient.put<{ message: string }>(`${this.basePath}/change-password`, data)
      return response
    } catch (error) {
      console.error('Change password error:', error)
      throw error
    }
  }
}

// Export singleton instance
export const authApi = new AuthApi()
