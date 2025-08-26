# FUBA Admin Portal

A professional, role-based admin portal for the Federation of Uganda Basketball Associations (FUBA). This application provides comprehensive management capabilities for basketball teams, players, games, and statistics with a modern, responsive interface.

**Note: This application has been restructured to work with a REST API backend at `http://localhost:5056` instead of Firebase. Currently using dummy data for development.**

## Features

### 🔐 Role-Based Access Control
- **Super Admin**: Full system access and management
- **Team Admin**: Manage specific team data and players
- **Stats Admin**: Record and manage game statistics

### 👥 User Management System
- **User Creation**: Create new admin users with different roles
- **Team Assignment**: Attach team admins to specific teams
- **Role Management**: Assign and modify user roles and permissions
- **User Status Control**: Activate/deactivate user accounts
- **Responsive Design**: Optimized for laptops (smaller fonts) and desktops (normal fonts)

### 📊 Comprehensive Management
- **Player Management**: Complete player profiles with statistics
- **Team Management**: Team information and roster management
- **Game Management**: Fixtures, scores, and live game updates
- **Statistics**: Detailed player and team performance metrics
- **Contracts**: Player contract management
- **Blog**: Content management for news and updates
- **User Management**: Admin user creation, role assignment, and team attachments

### 🎨 Professional UI/UX
- Modern, responsive design with Tailwind CSS
- Professional color scheme and typography
- Intuitive navigation and user experience
- Mobile-friendly interface
- Loading states and error handling

### 🏗️ Architecture
- **REST API Integration**: Clean service layer connecting to backend API at `http://localhost:5056`
- **Dummy Data**: Currently using dummy data for development and testing
- **Permission System**: Granular permission-based access control
- **Type Safety**: Full TypeScript implementation
- **State Management**: React Query for server state management
- **Form Handling**: React Hook Form with Zod validation

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Backend**: REST API at `http://localhost:5056`
- **Authentication**: Token-based authentication
- **State Management**: TanStack React Query
- **Form Handling**: React Hook Form + Zod
- **UI Components**: Custom components with Radix UI patterns
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Backend API server running at `http://localhost:5056` (optional - will use dummy data if not available)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fuba_admin_portal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5056
   API_BASE_URL=http://localhost:5056
   ```

4. **Backend API Setup** (Optional)
   - Ensure your backend API is running at `http://localhost:5056`
   - The application will use dummy data if the API is not available
   - API endpoints should follow REST conventions (GET /players, POST /players, etc.)

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## User Roles & Permissions

### Super Admin
- Full system access
- Manage all teams, players, and games
- **User management and system settings**
- **Create and manage other admin users**
- **Assign team admins to specific teams**
- Access to all statistics and reports

### Team Admin
- **Assigned to specific teams by Super Admin**
- Manage assigned team information
- Add/edit players for their team
- Update game scores for their team
- View team-specific statistics
- Manage team contracts

### Stats Admin
- Record game statistics
- Update player performance data
- View all statistics and reports
- Export statistical data
- Limited to statistics-related functions

## Demo Credentials

```
Super Admin: admin@fuba.ug / admin123
Team Admin: team@fuba.ug / team123
Stats Admin: stats@fuba.ug / stats123
```

**Note**: These credentials work with the dummy data implementation. When connected to a real API, use the credentials provided by your backend system.

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── dashboard/         # Dashboard pages
│   ├── login/            # Authentication
│   └── layout.tsx        # Root layout
├── components/           # Reusable UI components
│   └── ui/              # Base UI components
├── lib/                 # Utilities and configurations
│   ├── services/        # Data access layer
│   ├── permissions.ts   # Permission management
│   └── api-client.ts    # API client configuration
├── providers/           # React context providers
├── types/              # TypeScript type definitions
└── styles/             # Global styles
```

## User Management Features

### User Creation and Management
The system provides comprehensive user management capabilities:

```typescript
// Create new admin user
const newUser = {
  name: 'Jane Smith',
  email: 'jane@fuba.ug',
  role: 'team_admin',
  teamId: 'team-1', // For team admins
  permissions: getPermissionsForRole('team_admin'),
  isActive: true
}
```

### Team Assignment Workflow
1. **Create Team**: Super admin creates teams in the system
2. **Create Team Admin**: Super admin creates a new team admin user
3. **Assign Team**: During creation, team admin is attached to a specific team
4. **Scoped Access**: Team admin can only manage their assigned team's data

### Responsive Design Implementation
The user interface adapts to different screen sizes:
- **Mobile/Tablet**: Compact layouts with touch-friendly controls
- **Laptop**: Smaller fonts (`text-sm`) and condensed spacing
- **Desktop**: Normal fonts (`text-base lg:text-lg`) and comfortable spacing

```tsx
// Responsive font sizing example
<h1 className="text-2xl lg:text-3xl font-bold">User Management</h1>
<p className="text-sm lg:text-base text-gray-600">Description text</p>
```

### Permission-Based Access Control
```typescript
// Check user management permissions
if (permissions.hasPermission(PERMISSIONS.SYSTEM_ADMIN_MANAGE)) {
  // Show user management interface
}

// Team-specific access control
if (admin.role === 'team_admin' && admin.teamId === teamId) {
  // Allow team-specific operations
}
```

## Key Features Implementation

### Service Layer Architecture
The application uses a service layer pattern with REST API integration:

```typescript
// REST API implementation with dummy data fallback
export const playerService = new RestApiService<Player>('players')

// Automatically falls back to dummy data if API is unavailable
const players = await playerService.getAll() // Returns dummy data if API fails
```

### Permission System
Granular permissions with role-based access:

```typescript
const permissions = usePermissions(admin)
if (permissions.hasPermission(PERMISSIONS.PLAYERS_EDIT)) {
  // Show edit functionality
}
```

### Responsive Design
Mobile-first approach with professional styling:
- Responsive navigation with mobile sidebar
- Adaptive layouts for different screen sizes
- Touch-friendly interface elements

## API Integration

The application is designed to work with a REST API backend:

1. **Service Layer**: All data operations go through REST API service classes
2. **Dummy Data Fallback**: Automatically uses dummy data when API is unavailable
3. **Token Authentication**: Uses JWT tokens for secure API communication
4. **Type Safety**: Consistent data types across the application

### API Endpoints Expected:
- `GET /players` - Get all players
- `POST /players` - Create new player
- `PUT /players/:id` - Update player
- `DELETE /players/:id` - Delete player
- `POST /auth/login` - Authenticate user
- `POST /auth/register` - Register new admin
- Similar endpoints for teams, games, leagues, etc.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please contact the FUBA technical team or create an issue in the repository.
