import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';

const root = process.cwd();
const envLocal = path.join(root, '.env.local');
const envDefault = path.join(root, '.env');

if (fs.existsSync(envLocal)) {
  dotenv.config({ path: envLocal });
}
if (fs.existsSync(envDefault)) {
  dotenv.config({ path: envDefault });
}

export const env = {
  PORT: Number(process.env.API_PORT || process.env.PORT || 4000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || process.env.VITE_SITE_URL || 'https://sacredkingdom.travel',
  SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
  SUPABASE_ANON_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    '',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  CLOUDINARY_CLOUD_NAME:
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME || 'hqxti5zm',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT || 587),
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || 'Sacred Kingdom Travel <noreply@sacredkingdom.travel>',
};
