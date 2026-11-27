import dotenv from 'dotenv';
import path from 'path';

// Load .env from root or backend directory
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config(); // fallback to local directory .env

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_insecure_jwt_secret_key_change_in_prod',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  cors: {
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : ['http://localhost:5173', 'http://localhost:3000', 'http://localhost'],
  },
  adminSeed: {
    email: process.env.ADMIN_EMAIL || 'admin@ecommerce.local',
    password: process.env.ADMIN_PASSWORD || 'AdminPassword123!',
    name: process.env.ADMIN_NAME || 'Platform Administrator',
  },
};
