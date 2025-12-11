# Environment Setup Instructions

## Step 1: Create .env file

Create a file named `.env` in the `vocabulary-bot-server` directory with the following content:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration (Prisma)
# IMPORTANT: Replace 'YOUR_POSTGRES_PASSWORD' with your actual PostgreSQL password
DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/vocabulary_bot?schema=public"

# JWT Configuration
JWT_SECRET=c870bd104741f04a7927ca58405a32377fdadf6cdeb538281446888fc7dc599e
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Frontend Configuration
FRONTEND_URL=http://localhost:3000
```

## Step 2: Update DATABASE_URL

Replace `YOUR_POSTGRES_PASSWORD` in the DATABASE_URL with your actual PostgreSQL password.

For example, if your password is `mypassword123`, the line should be:

```
DATABASE_URL="postgresql://postgres:mypassword123@localhost:5432/vocabulary_bot?schema=public"
```

## Step 3: Save the file

Save the `.env` file in the root of the `vocabulary-bot-server` directory.

---

**Generated JWT Secret (already included above):**

```
c870bd104741f04a7927ca58405a32377fdadf6cdeb538281446888fc7dc599e
```

This is a cryptographically secure random key for signing JWT tokens.
