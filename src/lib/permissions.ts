import { AuthUser } from '@/types'

// Define all available permissions
export const PERMISSIONS = {
    // Player permissions
    PLAYERS_VIEW: 'players:view',
    PLAYERS_CREATE: 'players:create',
    PLAYERS_EDIT: 'players:edit',
    PLAYERS_DELETE: 'players:delete',
    PLAYERS_STATS: 'players:stats',

    // Team permissions
    TEAMS_VIEW: 'teams:view',
    TEAMS_CREATE: 'teams:create',
    TEAMS_EDIT: 'teams:edit',
    TEAMS_DELETE: 'teams:delete',
    TEAMS_MANAGE_PLAYERS: 'teams:manage_players',

    // Game permissions
    GAMES_VIEW: 'games:view',
    GAMES_CREATE: 'games:create',
    GAMES_EDIT: 'games:edit',
    GAMES_DELETE: 'games:delete',
    GAMES_MANAGE_SCORES: 'games:manage_scores',
    GAMES_EXPORT: 'games:export',

    // Stats permissions
    STATS_VIEW: 'stats:view',
    STATS_EDIT: 'stats:edit',
    STATS_EXPORT: 'stats:export',

    // Contract permissions
    CONTRACTS_VIEW: 'contracts:view',
    CONTRACTS_CREATE: 'contracts:create',
    CONTRACTS_EDIT: 'contracts:edit',
    CONTRACTS_DELETE: 'contracts:delete',

    // Blog permissions
    BLOG_VIEW: 'blog:view',
    BLOG_CREATE: 'blog:create',
    BLOG_EDIT: 'blog:edit',
    BLOG_DELETE: 'blog:delete',
    BLOG_PUBLISH: 'blog:publish',

    // System permissions
    SYSTEM_ADMIN_MANAGE: 'system:admin_manage',
    SYSTEM_USER_MANAGE: 'system:user_manage',
    SYSTEM_SETTINGS: 'system:settings',
    SYSTEM_BACKUP: 'system:backup',
    SYSTEM_ANALYTICS: 'system:analytics',
} as const

// Database role names mapped to normalized role keys
export const DB_ROLE_MAPPING = {
    'SuperAdmin': 'super_admin',
    'TeamAdmin': 'team_admin', 
    'Statistician': 'statistician',
    'Player': 'player',
    // Add common variations
    'player': 'player',
    'PLAYER': 'player',
    'Players': 'player'
} as const

// Role definitions with their permissions based on database roles
export const ROLE_PERMISSIONS = {
    super_admin: [
        // Full access to everything
        ...Object.values(PERMISSIONS)
    ],
    team_admin: [
        // Player management for their team
        PERMISSIONS.PLAYERS_VIEW,
        PERMISSIONS.PLAYERS_CREATE,
        PERMISSIONS.PLAYERS_EDIT,
        PERMISSIONS.PLAYERS_STATS,

        // Team management for their team
        PERMISSIONS.TEAMS_VIEW,
        PERMISSIONS.TEAMS_EDIT,
        PERMISSIONS.TEAMS_MANAGE_PLAYERS,

        // Game viewing and score management
        PERMISSIONS.GAMES_VIEW,
        PERMISSIONS.GAMES_MANAGE_SCORES,
        PERMISSIONS.GAMES_EXPORT,

        // Stats viewing and editing
        PERMISSIONS.STATS_VIEW,
        PERMISSIONS.STATS_EDIT,

        // Contract management for their team
        PERMISSIONS.CONTRACTS_VIEW,
        PERMISSIONS.CONTRACTS_CREATE,
        PERMISSIONS.CONTRACTS_EDIT,

        // Blog management
        PERMISSIONS.BLOG_VIEW,
        PERMISSIONS.BLOG_CREATE,
        PERMISSIONS.BLOG_EDIT,
    ],
    statistician: [
        // Limited to stats and game score management
        PERMISSIONS.PLAYERS_VIEW,
        PERMISSIONS.PLAYERS_STATS,
        PERMISSIONS.TEAMS_VIEW,
        PERMISSIONS.GAMES_VIEW,
        PERMISSIONS.GAMES_MANAGE_SCORES,
        PERMISSIONS.GAMES_EXPORT,
        PERMISSIONS.STATS_VIEW,
        PERMISSIONS.STATS_EDIT,
        PERMISSIONS.STATS_EXPORT,
    ],
    player: [
        // Very limited access - mostly viewing their own data
        PERMISSIONS.PLAYERS_VIEW, // Can view player profiles
        PERMISSIONS.TEAMS_VIEW,   // Can view team information
        PERMISSIONS.GAMES_VIEW,   // Can view game schedules
        PERMISSIONS.STATS_VIEW,   // Can view statistics
        PERMISSIONS.BLOG_VIEW,    // Can view blog posts
    ]
} as const

// Helper function to normalize database role names
export function normalizeRole(dbRoleName: string): keyof typeof ROLE_PERMISSIONS {
    console.log('normalizeRole called with:', dbRoleName)
    console.log('Available DB_ROLE_MAPPING keys:', Object.keys(DB_ROLE_MAPPING))
    const normalized = DB_ROLE_MAPPING[dbRoleName as keyof typeof DB_ROLE_MAPPING]
    console.log('normalized to:', normalized)
    return normalized || 'player' // Default to player if role not found
}

// Helper function to get permissions for a role
export function getPermissionsForRole(roleName: string): string[] {
    const normalizedRole = normalizeRole(roleName)
    return [...(ROLE_PERMISSIONS[normalizedRole] || [])]
}

// Permission checker functions
export class PermissionChecker {
    private user: AuthUser | null
    private permissions: string[]
    private normalizedRole: keyof typeof ROLE_PERMISSIONS

    constructor(user: AuthUser | null) {
        this.user = user
        this.normalizedRole = user ? normalizeRole(user.role) : 'player'
        this.permissions = user ? getPermissionsForRole(user.role) : []
        
        console.log('PermissionChecker constructor:', {
            user: user?.username,
            originalRole: user?.role,
            normalizedRole: this.normalizedRole,
            permissions: this.permissions
        })
    }

    hasPermission(permission: string): boolean {
        if (!this.user) return false
        
        // SuperAdmin bypass - allow even if inactive (temporary fix)
        if (this.user.role === 'SuperAdmin') {
            return this.permissions.includes(permission)
        }
        
        if (!this.user.isActive) return false
        return this.permissions.includes(permission)
    }

    hasAnyPermission(permissions: string[]): boolean {
        if (!this.user) return false
        
        // SuperAdmin bypass - allow even if inactive (temporary fix)
        if (this.user.role === 'SuperAdmin') {
            const result = permissions.some(permission => this.permissions.includes(permission))
            return result
        }
        
        if (!this.user.isActive) return false
        const result = permissions.some(permission => this.permissions.includes(permission))
        console.log('hasAnyPermission check:', {
            requestedPermissions: permissions,
            userPermissions: this.permissions,
            result
        })
        return result
    }

    hasAllPermissions(permissions: string[]): boolean {
        if (!this.user) return false
        
        // SuperAdmin bypass - allow even if inactive (temporary fix)
        if (this.user.role === 'SuperAdmin') {
            return permissions.every(permission => this.permissions.includes(permission))
        }
        
        if (!this.user.isActive) return false
        return permissions.every(permission => this.permissions.includes(permission))
    }

    canAccessTeam(teamId: string): boolean {
        if (!this.user) return false

        // Super admin can access all teams
        if (this.normalizedRole === 'super_admin') return true

        // Team admin can only access their assigned team (if we had team assignment)
        if (this.normalizedRole === 'team_admin') {
            // For now, team admins can access all teams until we implement team assignment
            return this.hasPermission(PERMISSIONS.TEAMS_VIEW)
        }

        // Statistician can view all teams but not manage
        if (this.normalizedRole === 'statistician') {
            return this.hasPermission(PERMISSIONS.TEAMS_VIEW)
        }

        // Players can view teams
        if (this.normalizedRole === 'player') {
            return this.hasPermission(PERMISSIONS.TEAMS_VIEW)
        }

        return false
    }

    canManagePlayer(playerId: string, playerTeamId?: string): boolean {
        if (!this.user) return false

        // Super admin can manage all players
        if (this.normalizedRole === 'super_admin') {
            return this.hasPermission(PERMISSIONS.PLAYERS_EDIT)
        }

        // Team admin can manage players (for now all players, later restrict to their team)
        if (this.normalizedRole === 'team_admin') {
            return this.hasPermission(PERMISSIONS.PLAYERS_EDIT)
        }

        // Statisticians and players cannot manage players
        return false
    }

    canManageGames(): boolean {
        if (!this.user) return false
        
        return this.hasAnyPermission([
            PERMISSIONS.GAMES_CREATE,
            PERMISSIONS.GAMES_EDIT,
            PERMISSIONS.GAMES_DELETE,
            PERMISSIONS.GAMES_MANAGE_SCORES
        ])
    }

    canViewDashboard(): boolean {
        console.log('canViewDashboard check:', {
            user: this.user,
            isActive: this.user?.isActive,
            role: this.user?.role,
            normalizedRole: this.normalizedRole,
            permissions: this.permissions
        })
        
        if (!this.user) return false
        
        // SuperAdmin bypass - always allow dashboard access
        if (this.user.role === 'SuperAdmin') return true
        
        if (!this.user.isActive) return false
        
        // All authenticated active users can view dashboard
        return this.hasAnyPermission([
            PERMISSIONS.PLAYERS_VIEW,
            PERMISSIONS.TEAMS_VIEW,
            PERMISSIONS.GAMES_VIEW,
            PERMISSIONS.STATS_VIEW
        ])
    }

    getAccessibleTeams(): string[] {
        if (!this.user) return []

        // Super admin and statistician can access all teams
        if (this.normalizedRole === 'super_admin' || this.normalizedRole === 'statistician') {
            return ['*'] // Wildcard for all teams
        }

        // Team admin can access all teams for now (later restrict to their team)
        if (this.normalizedRole === 'team_admin') {
            return ['*']
        }

        // Players can view all teams
        if (this.normalizedRole === 'player') {
            return ['*']
        }

        return []
    }

    getRoleName(): string {
        return this.user?.role || 'Unknown'
    }

    getNormalizedRole(): keyof typeof ROLE_PERMISSIONS {
        return this.normalizedRole
    }

    getPermissions(): string[] {
        return [...this.permissions]
    }
}

// Hook for using permissions in components
export function usePermissions(user: AuthUser | null) {
    return new PermissionChecker(user)
}

// Helper function to get role display name
export function getRoleDisplayName(role: string): string {
    const normalizedRole = normalizeRole(role)
    const roleNames = {
        super_admin: 'Super Admin',
        team_admin: 'Team Admin', 
        statistician: 'Statistician',
        player: 'Player'
    }
    return roleNames[normalizedRole] || role
}

// Helper function to get role description
export function getRoleDescription(role: string): string {
    const normalizedRole = normalizeRole(role)
    const descriptions = {
        super_admin: 'Full system access and management capabilities',
        team_admin: 'Manage team data, players, and team-specific operations',
        statistician: 'Record and manage game statistics and player performance data',
        player: 'View player profiles, teams, games, and statistics'
    }
    return descriptions[normalizedRole] || ''
}

// Helper function to check if user has admin privileges
export function isAdmin(user: AuthUser | null): boolean {
    if (!user || !user.isActive) return false
    const normalizedRole = normalizeRole(user.role)
    return ['super_admin', 'team_admin'].includes(normalizedRole)
}

// Helper function to check if user can manage system settings
export function canManageSystem(user: AuthUser | null): boolean {
    if (!user || !user.isActive) return false
    const normalizedRole = normalizeRole(user.role)
    return normalizedRole === 'super_admin'
}