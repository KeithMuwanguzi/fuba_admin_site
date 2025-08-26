# API Service Structure

This directory contains a simple, clean API service structure for the FUBA Admin Portal. The structure is designed to be straightforward and easy to use without complex hooks or abstractions.

## Structure

```
src/lib/api/
├── base.ts          # Base API client with interceptors
├── auth.ts          # Authentication endpoints
├── dashboard.ts     # Dashboard statistics
├── players.ts       # Player management
├── teams.ts         # Team management  
├── games.ts         # Game/fixture management
├── index.ts         # Main exports
└── README.md        # This file
```

## Usage

### Basic Usage

```typescript
import { api } from '@/lib/api'

// Login
try {
  const response = await api.auth.login({ email, password })
  console.log('Login successful:', response)
} catch (error) {
  console.error('Login failed:', error)
}

// Get dashboard stats
const stats = await api.dashboard.getStats()

// Get all players
const players = await api.players.getAll()

// Get filtered teams
const activeTeams = await api.teams.getAll({ isActive: true })
```

### Individual Service Usage

```typescript
import { authApi, dashboardApi, playersApi } from '@/lib/api'

// Use individual services
const loginResponse = await authApi.login(credentials)
const dashboardStats = await dashboardApi.getStats()
const allPlayers = await playersApi.getAll()
```

### Error Handling

```typescript
import { api, ApiError } from '@/lib/api'

try {
  const data = await api.players.getById('123')
} catch (error) {
  if (error instanceof ApiError) {
    console.error('API Error:', error.message, error.status)
  } else {
    console.error('Unexpected error:', error)
  }
}
```

### Token Management

The API client automatically handles authentication tokens:

```typescript
import { apiClient } from '@/lib/api'

// Set token (usually done in auth provider)
apiClient.setToken('your-jwt-token')

// Clear token on logout
apiClient.setToken(null)
```

## Configuration

Set your API base URL in environment variables:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
```

## Available Endpoints

### Authentication (`/auth`)
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout  
- `POST /auth/refresh` - Refresh token
- `GET /auth/profile` - Get user profile
- `PUT /auth/change-password` - Change password

### Dashboard (`/dashboard`)
- `GET /dashboard/stats` - Get dashboard statistics
  ```json
  {
    "TotalPlayers": 0,
    "TotalTeams": 0,
    "TotalUsers": 1,
    "UpcomingGames": 0,
    "LiveGames": 0,
    "GamesOfTheWeek": 0,
    "CompletedGames": 0,
    "ActiveTeams": 0,
    "TotalGames": 0
  }
  ```
- `GET /dashboard/activity` - Get recent activity
- `GET /dashboard/system-health` - Get system health (admin only)
- `GET /dashboard/analytics` - Get analytics data
- `GET /dashboard/widgets` - Get widget configuration

### Players (`/players`)
- `GET /players` - Get all players
- `GET /players/:id` - Get player by ID
- `POST /players` - Create new player
- `PUT /players/:id` - Update player
- `DELETE /players/:id` - Delete player

### Teams (`/teams`)
- `GET /teams` - Get all teams
- `GET /teams/:id` - Get team by ID
- `POST /teams` - Create new team
- `PUT /teams/:id` - Update team
- `DELETE /teams/:id` - Delete team
- `GET /teams/:id/players` - Get team players

### Games (`/games`)
- `GET /games` - Get all games
- `GET /games/:id` - Get game by ID
- `POST /games` - Create new game
- `PUT /games/:id` - Update game
- `DELETE /games/:id` - Delete game
- `PUT /games/:id/score` - Update game score
- `PUT /games/:id/status` - Update game status

## Features

- **Simple & Clean**: No complex hooks or abstractions
- **Type Safety**: Full TypeScript support with proper types
- **Error Handling**: Consistent error handling with ApiError class
- **Interceptors**: Automatic token management and request/response handling
- **Timeout Support**: Configurable request timeouts
- **Backwards Compatibility**: Legacy exports for existing code

## Migration from Previous API

If you have existing code using the old API structure, the new structure provides backwards compatibility:

```typescript
// Old way (still works)
import { playerService, teamService, gameService } from '@/lib/api'

// New way (recommended)
import { api } from '@/lib/api'
const players = await api.players.getAll()
```
