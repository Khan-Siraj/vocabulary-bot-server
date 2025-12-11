# Vocabulary Bot Server

Backend API for Vocabulary Bot - User authentication and data management using Node.js, Express, TypeScript, Prisma, and PostgreSQL.

## 🚀 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt

## 📋 Prerequisites

- Node.js v18 or higher
- PostgreSQL v14 or higher
- pgAdmin4 (for database management)
- npm or yarn

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and update the following values:

```env
# Update with your PostgreSQL credentials
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/vocabulary_bot?schema=public"

# Generate a secure JWT secret (minimum 32 characters)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
```

### 3. Create Database

Using pgAdmin4 or psql, create a new database:

```sql
CREATE DATABASE vocabulary_bot;
```

### 4. Run Prisma Migrations

Generate Prisma Client and create database tables:

```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema to database (creates tables)
npm run prisma:push

# Or use migrations (recommended for production)
npm run prisma:migrate
```

### 5. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:5000`

## 📁 Project Structure

```
vocabulary-bot-server/
├── prisma/
│   └── schema.prisma          # Prisma schema definition
├── src/
│   ├── config/
│   │   ├── database.ts        # Prisma client instance
│   │   └── env.ts             # Environment configuration
│   ├── models/
│   │   └── User.ts            # User model and database operations
│   ├── services/
│   │   └── token.service.ts   # JWT token management
│   ├── utils/
│   │   ├── password.ts        # Password hashing utilities
│   │   └── validators.ts      # Input validation utilities
│   └── types/
│       └── user.types.ts      # TypeScript type definitions
├── .env.example               # Environment variables template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🗄️ Database Schema

### Users Table

- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `password_hash` (String)
- `username` (String, Unique)
- `display_name` (String, Optional)
- `avatar_url` (String, Optional)
- `learning_goal` (String, Optional)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)
- `last_login` (Timestamp, Optional)
- `email_verified` (Boolean)
- `is_active` (Boolean)

### Refresh Tokens Table

- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users.id)
- `token` (String, Unique)
- `expires_at` (Timestamp)
- `created_at` (Timestamp)
- `revoked` (Boolean)

### Password Reset Tokens Table

- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users.id)
- `token` (String, Unique)
- `expires_at` (Timestamp)
- `created_at` (Timestamp)
- `used` (Boolean)

### User Sessions Table

- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users.id)
- `device_info` (String, Optional)
- `ip_address` (String, Optional)
- `last_activity` (Timestamp)
- `created_at` (Timestamp)

## 🔧 Available Scripts

```bash
# Development
npm run dev              # Start development server with hot reload

# Build
npm run build            # Compile TypeScript to JavaScript

# Production
npm start                # Start production server

# Prisma
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run database migrations
npm run prisma:push      # Push schema to database (dev)
npm run prisma:studio    # Open Prisma Studio (database GUI)

# Testing
npm test                 # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate test coverage report
```

## 🔐 Security Features

- **Password Hashing**: bcrypt with cost factor 12
- **JWT Authentication**: Separate access and refresh tokens
- **Token Rotation**: Refresh tokens are rotated on use
- **Password Validation**: Enforces strong password requirements
- **Input Sanitization**: XSS protection on all user inputs
- **Rate Limiting**: Prevents brute-force attacks
- **CORS**: Configured for frontend origin only
- **Security Headers**: Helmet.js for HTTP security headers

## 🚧 Next Steps

- [ ] Implement authentication controllers
- [ ] Create Express routes
- [ ] Add middleware (auth, validation, error handling)
- [ ] Implement authentication service
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Write unit and integration tests
- [ ] Set up CI/CD pipeline

## 📝 Environment Variables

| Variable                 | Description                          | Default                 |
| ------------------------ | ------------------------------------ | ----------------------- |
| `PORT`                   | Server port                          | `5000`                  |
| `NODE_ENV`               | Environment (development/production) | `development`           |
| `DATABASE_URL`           | PostgreSQL connection string         | -                       |
| `JWT_SECRET`             | Secret key for JWT signing           | -                       |
| `JWT_ACCESS_EXPIRATION`  | Access token expiration              | `15m`                   |
| `JWT_REFRESH_EXPIRATION` | Refresh token expiration             | `7d`                    |
| `FRONTEND_URL`           | Frontend application URL             | `http://localhost:3000` |

## 🤝 Contributing

This is part of the Vocabulary Bot project. See the main repository for contribution guidelines.

## 📄 License

MIT
