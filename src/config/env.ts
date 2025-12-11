import dotenv from 'dotenv';

dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  databaseUrl: string;
  jwt: {
    secret: string;
    accessExpiration: string;
    refreshExpiration: string;
  };
  frontend: {
    url: string;
  };
}

const jwtSecret = process.env.JWT_SECRET || '';
const databaseUrl = process.env.DATABASE_URL || '';

// Validate critical configuration early
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required in environment variables');
}

if (!jwtSecret) {
  throw new Error('JWT_SECRET is required in environment variables');
}

if (jwtSecret.length < 32) {
  console.warn('⚠️  WARNING: JWT_SECRET should be at least 32 characters for security');
}

const config: Config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl,
  jwt: {
    secret: jwtSecret,
    accessExpiration: process.env.JWT_ACCESS_EXPIRATION || '15m',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
  },
  frontend: {
    url: process.env.FRONTEND_URL || 'http://localhost:3000',
  },
};

export default config;
