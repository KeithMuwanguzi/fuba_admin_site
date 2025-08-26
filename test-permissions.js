// Simple test to verify permissions system
const { normalizeRole, getPermissionsForRole, PermissionChecker, PERMISSIONS } = require('./src/lib/permissions.ts');

// Test data
const testUsers = [
    { id: 1, username: 'admin', email: 'admin@test.com', role: 'SuperAdmin', roleId: 1, isActive: true, lastLoginDate: '2025-01-01' },
    { id: 2, username: 'team', email: 'team@test.com', role: 'TeamAdmin', roleId: 2, isActive: true, lastLoginDate: '2025-01-01' },
    { id: 3, username: 'stats', email: 'stats@test.com', role: 'Statistician', roleId: 3, isActive: true, lastLoginDate: '2025-01-01' },
    { id: 4, username: 'player', email: 'player@test.com', role: 'Player', roleId: 4, isActive: true, lastLoginDate: '2025-01-01' }
];

console.log('Testing permissions system...\n');

testUsers.forEach(user => {
    console.log(`Testing user: ${user.username} (${user.role})`);

    const normalizedRole = normalizeRole(user.role);
    console.log(`  Normalized role: ${normalizedRole}`);

    const permissions = getPermissionsForRole(user.role);
    console.log(`  Permissions count: ${permissions.length}`);

    const checker = new PermissionChecker(user);
    console.log(`  Can view dashboard: ${checker.canViewDashboard()}`);
    console.log(`  Can manage players: ${checker.hasPermission(PERMISSIONS.PLAYERS_EDIT)}`);
    console.log(`  Can view teams: ${checker.hasPermission(PERMISSIONS.TEAMS_VIEW)}`);
    console.log('');
});