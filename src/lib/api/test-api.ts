/**
 * Simple API Test Functions
 * 
 * Use these functions to test your API endpoints
 */

import { api, ApiError } from './index'

// Test the dashboard stats endpoint
export async function testDashboardStats() {
  console.log('🧪 Testing Dashboard Stats API...')
  
  try {
    const stats = await api.dashboard.getStats()
    console.log('✅ Dashboard stats retrieved successfully:', stats)
    
    // Log the individual properties
    console.log('📊 Stats breakdown:')
    console.log(`  - Total Players: ${stats.TotalPlayers}`)
    console.log(`  - Total Teams: ${stats.TotalTeams}`)
    console.log(`  - Total Users: ${stats.TotalUsers}`)
    console.log(`  - Upcoming Games: ${stats.UpcomingGames}`)
    console.log(`  - Live Games: ${stats.LiveGames}`)
    console.log(`  - Games of the Week: ${stats.GamesOfTheWeek}`)
    console.log(`  - Completed Games: ${stats.CompletedGames}`)
    console.log(`  - Active Teams: ${stats.ActiveTeams}`)
    console.log(`  - Total Games: ${stats.TotalGames}`)
    
    return stats
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('❌ API Error:', error.message, `(Status: ${error.status})`)
    } else {
      console.error('❌ Unexpected error:', error)
    }
    throw error
  }
}

// Test the auth login endpoint
export async function testAuthLogin(email: string, password: string) {
  console.log('🧪 Testing Auth Login API...')
  
  try {
    const response = await api.auth.login({ email, password })
    console.log('✅ Login successful:', response.Message)
    console.log('👤 User:', response.Employee.Username)
    console.log('🎫 Token received:', response.Token ? 'Yes' : 'No')
    
    return response
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('❌ Login failed:', error.message, `(Status: ${error.status})`)
    } else {
      console.error('❌ Unexpected error:', error)
    }
    throw error
  }
}

// Test the auth logout endpoint
export async function testAuthLogout(username: string) {
  console.log('🧪 Testing Auth Logout API...')
  
  try {
    const response = await api.auth.logout(username)
    console.log('✅ Logout successful:', response.message)
    
    return response
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('❌ Logout failed:', error.message, `(Status: ${error.status})`)
    } else {
      console.error('❌ Unexpected error:', error)
    }
    throw error
  }
}

// Test all endpoints in sequence
export async function runAllTests() {
  console.log('🚀 Starting API Tests...\n')
  
  try {
    // Test dashboard stats (no auth required)
    await testDashboardStats()
    console.log('\n')
    
    // Note: Add your actual login credentials here to test auth
    // await testAuthLogin('your-email@example.com', 'your-password')
    // await testAuthLogout('your-username')
    
    console.log('🎉 All tests completed!')
  } catch (error) {
    console.error('💥 Test suite failed:', error)
  }
}

// Simple function to test API connectivity
export async function testApiConnectivity() {
  console.log('🔌 Testing API connectivity...')
  
  try {
    // Try to get dashboard stats as a connectivity test
    await api.dashboard.getStats()
    console.log('✅ API is reachable and responding')
    return true
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        console.log('🔐 API is reachable but requires authentication')
        return true
      } else {
        console.error('❌ API error:', error.message, `(Status: ${error.status})`)
      }
    } else {
      console.error('❌ Network error - API might be down:', error)
    }
    return false
  }
}

// Export for use in browser console or tests
if (typeof window !== 'undefined') {
  (window as any).apiTests = {
    testDashboardStats,
    testAuthLogin,
    testAuthLogout,
    runAllTests,
    testApiConnectivity,
  }
  console.log('🛠️  API test functions available in window.apiTests')
}
