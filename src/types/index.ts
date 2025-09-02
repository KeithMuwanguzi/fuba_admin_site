

export interface Permission {
  id: string
  name: string
  description: string
  category: 'players' | 'teams' | 'games' | 'stats' | 'contracts' | 'blog' | 'system'
}

export interface UserRole {
  super_admin: {
    name: 'Super Admin'
    permissions: string[]
    description: 'Full system access and management'
  }
  team_admin: {
    name: 'Team Admin'
    permissions: string[]
    description: 'Manage specific team data and players'
  }
  stats_admin: {
    name: 'Stats Admin'
    permissions: string[]
    description: 'Record and manage game statistics only'
  }
}

// Authentication Types
export interface Employee {
  UserId: number
  Username: string
  Email: string
  Password: string
  RoleId: number
  LoginFailedAttempts: number
  CreatedAt: string
  UpdatedAt: string
  LastLoginDate: string
  IsActive: boolean
  Locked: boolean
  Deleted: boolean
  RoleName: string
}

export interface LoginResponse {
  Token: string
  Message: string
  Employee: Employee
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthUser {
  id: number
  username: string
  email: string
  role: string
  roleId: number
  isActive: boolean
  lastLoginDate: string
  name?: string // Display name (derived from username)
  lastLogin?: string // Alias for lastLoginDate
  teamId?: number // For team-specific access (Player role team assignment)
}

// League Types
export interface League {
  LeagueID: number
  LeagueName: string
  Gender: 'Men' | 'Women'
  NickName: string
  NumberOfTeams: number
}

export interface LeagueStats {
  totalLeagues: number
  menLeagues: number
  womenLeagues: number
  totalTeams: number
  averageTeamsPerLeague: number
}

// Team Types
export interface Team {
  TeamID: number
  LeagueID: number
  TeamName: string
  LeagueName: string
  HomeVenue: string
  CreatedAt: string
  IsActive: boolean
  TeamLogoUrl?: string | null
}

export interface TeamStats {
  totalTeams: number
  activeTeams: number
  inactiveTeams: number
  totalLeagues: number
  averageTeamsPerLeague: number
  teamsWithLogos: number
}

// Player Types
export interface Player {
  PlayerID: number
  UserID?: number // Link to the User/Employee record
  Username: string
  Email: string
  DisplayName?: string | null
  TeamID: number
  TeamName?: string
  FirstName: string
  LastName: string
  DOB?: string | null
  Position?: string | null
  JerseyNumber?: number | null
  HeightCM?: number | null
  WeightKG?: number | null
  IsActive: boolean
  CreatedAt: string
}

export interface AddPlayerDto {
  Username: string
  Email: string
  TeamID: number
  FirstName: string
  LastName: string
  DOB: string
  Position: string
  JerseyNumber: number
  HeightCM: number
  WeightKG: number
}

export interface PlayerFilters {
  teamId?: number
  position?: string
  isActive?: boolean
  search?: string
  teamName?: string
}

export interface PlayerStats {
  totalPlayers: number
  activePlayers: number
  inactivePlayers: number
  playersWithPositions: number
  averagePlayersPerTeam: number
}