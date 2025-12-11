# Backend Setup Guide

## Quick Start

Follow these steps to set up the Vocabulary Bot backend server:

### Step 1: Install Dependencies

Navigate to the server directory and install all required packages:

```bash
cd d:\Personal\bot\vocabulary-bot-server
npm install
```

This will install:

- Express.js (web framework)
- Prisma (ORM)
- TypeScript
- bcrypt (password hashing)
- jsonwebtoken (JWT authentication)
- And all other dependencies

### Step 2: Create `.env` File

Copy the example environment file:

```bash
cp .env.example .env
```

Then edit `.env` and update these values:

```env
DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/vocabulary_bot?schema=public"
JWT_SECRET="generate-a-random-32-character-secret-key-here"
```

**To generate a secure JWT_SECRET**, you can use Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 3: Create PostgreSQL Database

Open **pgAdmin4** and create a new database:

1. Right-click on "Databases"
2. Select "Create" → "Database..."
3. Name it: `vocabulary_bot`
4. Click "Save"

Or use SQL:

```sql
CREATE DATABASE vocabulary_bot;
```

### Step 4: Initialize Prisma

Generate the Prisma Client and create database tables:

```bash
# Generate Prisma Client (creates TypeScript types)
npm run prisma:generate

# Push schema to database (creates all tables)
npm run prisma:push
```

You should see output like:

```
✅ Generated Prisma Client
✅ The database is now in sync with your Prisma schema
```

### Step 5: Verify Setup

Check that everything is working:

```bash
# Open Prisma Studio to view your database
npm run prisma:studio
```

This will open a browser window where you can see your database tables (users, refresh_tokens, etc.)

### Step 6: Start Development Server

```bash
npm run dev
```

You should see:

```
✅ Prisma connected to database successfully
Server running on http://localhost:5000
```

## Troubleshooting

### "Cannot find module" errors

Run `npm install` again to ensure all dependencies are installed.

### Database connection errors

- Check that PostgreSQL is running
- Verify your DATABASE_URL in `.env` is correct
- Ensure the database `vocabulary_bot` exists in pgAdmin4

### Prisma errors

- Run `npm run prisma:generate` to regenerate the Prisma Client
- Run `npm run prisma:push` to sync the database schema

## Next Steps

Once the server is running, we'll implement:

1. Authentication controllers (register, login, logout)
2. Express routes and middleware
3. Frontend integration
4. Testing

## Useful Commands

```bash
# View database in browser
npm run prisma:studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# View Prisma schema
cat prisma/schema.prisma

# Check TypeScript compilation
npm run build
```
