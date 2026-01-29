# Vacancy Backend - Office Attendance Tracking System

A complete backend API for managing office attendance and vacancy tracking with Google OAuth authentication.

## Features

- 🔐 Google OAuth authentication with JWT tokens
- 👥 User management with role-based access control (ADMIN/USER)
- 📅 Declaration system for office/open space attendance
- 🔑 Key type tracking (NONE/DIGITAL/PHYSICAL)
- 📊 Presence analytics (last 4 weeks data)
- 🛡️ Protected routes with middleware
- 📦 PostgreSQL database with Prisma ORM
- 🏗️ Clean architecture with services, controllers, and routes

## Tech Stack

- **Node.js** with **TypeScript**
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma** - ORM
- **Google OAuth** - Authentication
- **JWT** - Token-based authorization

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- Google OAuth credentials (Client ID and Secret)

## Setup Instructions

### 1. Clone the repository

```bash
git clone <repository-url>
cd Vacancy-back
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://username:password@localhost:5432/vacancy_db?schema=public"
JWT_SECRET=your-secret-key-here-change-in-production
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
FRONTEND_URL=http://localhost:5173
```

### 4. Set up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to "Credentials" and create OAuth 2.0 Client ID
5. Add authorized redirect URIs
6. Copy Client ID and Client Secret to `.env`

### 5. Set up the database

Generate Prisma client:

```bash
npm run prisma:generate
```

Push the schema to the database:

```bash
npm run prisma:push
```

Or create and run migrations:

```bash
npm run prisma:migrate
```

### 6. Start the development server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 7. Build for production

```bash
npm run build
npm start
```

## API Endpoints

### Authentication Routes

- `POST /api/auth/google` - Google OAuth login
  - Body: `{ "token": "google-id-token" }`
  - Returns: `{ "token": "jwt-token", "user": {...} }`

- `GET /api/auth/me` - Get current user info
  - Headers: `Authorization: Bearer <jwt-token>`
  - Returns: User object

### Admin Routes (Admin Only)

All admin routes require authentication and admin role.

- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/:id` - Update user
  - Body: `{ "name"?, "role"?, "keyType"? }`
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/presence` - Get last 4 weeks presence data

### Declaration Routes (Authenticated Users)

- `GET /api/declarations/week` - Get current week declarations (all users)
- `GET /api/declarations/my` - Get current user's declarations
- `POST /api/declarations` - Create/update declaration
  - Body: `{ "date": "2024-01-29", "location": "OFFICE" | "OPEN_SPACE" }`
- `DELETE /api/declarations/:id` - Delete declaration

### Health Check

- `GET /health` - Server health status

## Database Schema

### User Model

```prisma
model User {
  id           String        @id @default(uuid())
  email        String        @unique
  name         String
  role         Role          @default(USER)  // ADMIN | USER
  keyType      KeyType       @default(NONE)  // NONE | DIGITAL | PHYSICAL
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
  declarations Declaration[]
}
```

### Declaration Model

```prisma
model Declaration {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  date      DateTime
  location  Location  // OFFICE | OPEN_SPACE
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@unique([userId, date])
}
```

## Project Structure

```
src/
├── index.ts              # Server entry point
├── app.ts                # Express app configuration
├── config/
│   └── index.ts          # Environment configuration
├── middleware/
│   ├── auth.ts           # JWT authentication middleware
│   └── adminOnly.ts      # Admin role check middleware
├── routes/
│   ├── auth.routes.ts    # Authentication routes
│   ├── admin.routes.ts   # Admin routes
│   └── declaration.routes.ts # Declaration routes
├── controllers/
│   ├── auth.controller.ts      # Auth logic
│   ├── admin.controller.ts     # Admin operations
│   └── declaration.controller.ts # Declaration CRUD
├── services/
│   ├── auth.service.ts         # Google OAuth & JWT
│   ├── user.service.ts         # User operations
│   └── declaration.service.ts  # Declaration operations
└── types/
    └── index.ts          # TypeScript type definitions

prisma/
└── schema.prisma         # Complete database schema
```

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:push` - Push schema to database
- `npm run prisma:studio` - Open Prisma Studio

## Security Features

- JWT token-based authentication
- Role-based access control (RBAC)
- Google OAuth integration
- Protected routes with middleware
- CORS configuration
- Input validation
- Secure environment variable handling
- Graceful shutdown with connection cleanup
- Admin self-deletion prevention

### Security Recommendations for Production

1. **Rate Limiting**: Add rate limiting middleware (e.g., `express-rate-limit`) to prevent brute-force attacks on authentication endpoints
2. **HTTPS**: Always use HTTPS in production
3. **Environment Variables**: Never commit `.env` files
4. **Database**: Use strong passwords and restrict database access
5. **CORS**: Configure CORS with specific allowed origins
6. **Input Validation**: Consider using a validation library like Zod or Joi for comprehensive input validation
7. **Monitoring**: Add logging and monitoring for security events

## Error Handling

The API uses standard HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Development

### Adding New Routes

1. Create controller in `src/controllers/`
2. Create service in `src/services/` if needed
3. Create route in `src/routes/`
4. Import and use in `src/app.ts`

### Database Changes

1. Modify schema in `prisma/schema/`
2. Run `npm run prisma:generate`
3. Run `npm run prisma:migrate` or `npm run prisma:push`

## License

ISC
