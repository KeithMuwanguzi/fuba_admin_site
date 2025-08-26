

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
  teamId?: string // For team-specific access (if needed later)
}