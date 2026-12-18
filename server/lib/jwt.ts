import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { env } from './env.js';

const JWT_EXPIRES_IN: jwt.SignOptions['expiresIn'] = '12h';
const REFRESH_TOKEN_EXPIRES_IN: jwt.SignOptions['expiresIn'] = '30d';
export const ACCESS_TOKEN_MAX_AGE_MS = 12 * 60 * 60 * 1000;
export const REFRESH_TOKEN_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
  permissions?: string[];
}

/**
 * Strip exp / iat / nbf before signing so refresh never throws.
 */
export function signingPayload(payload: TokenPayload): TokenPayload {
  const decoded = payload as TokenPayload & { exp?: number; iat?: number; nbf?: number };
  return {
    userId: decoded.userId,
    email: decoded.email,
    role: decoded.role,
    name: decoded.name,
    permissions: Array.isArray(decoded.permissions) ? decoded.permissions : [],
  };
}

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(signingPayload(payload), env.JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function generateRefreshToken(payload: TokenPayload): string {
  return jwt.sign(signingPayload(payload), env.JWT_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES_IN,
  });
}

export function generateAuthTokens(payload: TokenPayload) {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    if (!token || typeof token !== 'string') return null;
    return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function setAuthCookies(res: Response, accessToken: string, refreshToken?: string) {
  const isProd = env.NODE_ENV === 'production';
  res.cookie('access_token', accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_TOKEN_MAX_AGE_MS,
  });
  if (refreshToken) {
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: REFRESH_TOKEN_MAX_AGE_MS,
    });
  }
}

export function clearAuthCookies(res: Response) {
  res.clearCookie('access_token', { path: '/' });
  res.clearCookie('refresh_token', { path: '/' });
}

export function getTokenFromRequest(req: Request): { accessToken?: string; refreshToken?: string } {
  const authHeader = req.headers.authorization;
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  return {
    accessToken: bearer || req.cookies?.access_token,
    refreshToken: req.cookies?.refresh_token,
  };
}
