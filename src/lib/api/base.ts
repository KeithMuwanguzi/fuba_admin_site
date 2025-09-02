/**
 * Base API Client with interceptors and common configuration
 */

interface ApiConfig {
  baseURL: string
  timeout: number
}

interface ApiResponse<T = any> {
  data: T
  status: number
  statusText: string
}

class ApiError extends Error {
  status?: number
  statusText?: string

  constructor(params: { message: string; status?: number; statusText?: string }) {
    super(params.message)
    this.name = 'ApiError'
    this.status = params.status
    this.statusText = params.statusText
  }
}

class ApiClient {
  private config: ApiConfig
  private token: string | null = null

  constructor(config: ApiConfig) {
    this.config = config
  }

  /**
   * Set authentication token
   */
  setToken(token: string | null) {
    this.token = token
  }

  /**
   * Get authentication token
   */
  getToken(): string | null {
    return this.token
  }

  /**
   * Request interceptor - adds auth headers and common config
   */
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }

    return headers
  }

  /**
   * Response interceptor - handles common response logic
   */
  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const contentType = response.headers.get('content-type')
    let data: T

    try {
      if (contentType?.includes('application/json')) {
        data = await response.json()
      } else {
        data = (await response.text()) as unknown as T
      }
    } catch (error) {
      throw new ApiError({
        message: 'Failed to parse response',
        status: response.status,
        statusText: response.statusText,
      })
    }

    if (!response.ok) {
      // Handle both lowercase 'message' and uppercase 'Message' from API
      const errorMessage = typeof data === 'object' && data 
        ? (data as any).Message || (data as any).message || `Request failed with status ${response.status}`
        : `Request failed with status ${response.status}`
      
      throw new ApiError({
        message: errorMessage,
        status: response.status,
        statusText: response.statusText,
      })
    }

    return {
      data,
      status: response.status,
      statusText: response.statusText,
    }
  }

  /**
   * GET request
   */
  async get<T = any>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${this.config.baseURL}${endpoint}`)
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value)
      })
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout)

    try {
      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: this.getHeaders(),
        signal: controller.signal,
      })

      const result = await this.handleResponse<T>(response)
      return result.data
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ApiError({ message: 'Request timeout' })
      }
      throw error
    } finally {
      clearTimeout(timeoutId)
    }
  }

  /**
   * POST request
   */
  async post<T = any>(endpoint: string, data?: any): Promise<T> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout)

    try {
      const response = await fetch(`${this.config.baseURL}${endpoint}`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: data ? JSON.stringify(data) : undefined,
        signal: controller.signal,
      })

      const result = await this.handleResponse<T>(response)
      return result.data
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ApiError({ message: 'Request timeout' })
      }
      throw error
    } finally {
      clearTimeout(timeoutId)
    }
  }

  /**
   * PUT request
   */
  async put<T = any>(endpoint: string, data?: any): Promise<T> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout)

    try {
      const response = await fetch(`${this.config.baseURL}${endpoint}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: data ? JSON.stringify(data) : undefined,
        signal: controller.signal,
      })

      const result = await this.handleResponse<T>(response)
      return result.data
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ApiError({ message: 'Request timeout' })
      }
      throw error
    } finally {
      clearTimeout(timeoutId)
    }
  }

  /**
   * DELETE request
   */
  async delete<T = any>(endpoint: string): Promise<T> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout)

    try {
      const response = await fetch(`${this.config.baseURL}${endpoint}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
        signal: controller.signal,
      })

      const result = await this.handleResponse<T>(response)
      return result.data
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ApiError({ message: 'Request timeout' })
      }
      throw error
    } finally {
      clearTimeout(timeoutId)
    }
  }
}

// Create the main API client instance
const apiClient = new ApiClient({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api',
  timeout: 30000, // 30 seconds
})

export { apiClient, ApiClient, ApiError }
export type { ApiResponse, ApiConfig }
