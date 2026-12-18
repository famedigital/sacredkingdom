import type { Request, Response, NextFunction } from 'express';
import { getTokenFromRequest, verifyToken, type TokenPayload } from './jwt.js';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions?: string[] | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AdminUser;
    }
  }
}

export const Permissions = {
  BLOG_CREATE: 'blog.create',
  BLOG_READ: 'blog.read',
  BLOG_EDIT: 'blog.edit',
  BLOG_DELETE: 'blog.delete',
  BLOG_PUBLISH: 'blog.publish',
  TOUR_CREATE: 'tour.create',
  TOUR_READ: 'tour.read',
  TOUR_EDIT: 'tour.edit',
  TOUR_DELETE: 'tour.delete',
  TOUR_PUBLISH: 'tour.publish',
  USER_MANAGE: 'user.manage',
  USER_READ: 'user.read',
  SETTINGS_EDIT: 'settings.edit',
  SETTINGS_READ: 'settings.read',
  BOOKING_MANAGE: 'booking.manage',
  BOOKING_READ: 'booking.read',
  INQUIRY_MANAGE: 'inquiry.manage',
  INQUIRY_READ: 'inquiry.read',
  ANALYTICS_VIEW: 'analytics.view',
  MEDIA_UPLOAD: 'media.upload',
  MEDIA_DELETE: 'media.delete',
  MEDIA_MANAGE: 'media.manage',
  OPERATIONS_READ: 'operations.read',
  OPERATIONS_MANAGE: 'operations.manage',
} as const;

export function normalizePermissions(permissions: unknown): string[] {
  return Array.isArray(permissions) ? permissions.filter((p): p is string => typeof p === 'string') : [];
}

export function hasPermission(user: AdminUser, permission: string): boolean {
  const role = user.role?.toLowerCase() ?? '';
  if (role === 'admin' || role === 'super_admin') return true;
  return normalizePermissions(user.permissions).includes(permission);
}

function payloadToUser(p: TokenPayload): AdminUser {
  return {
    id: p.userId,
    email: p.email,
    name: p.name,
    role: p.role,
    permissions: normalizePermissions(p.permissions),
  };
}

export function requireAuth(permission?: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const { accessToken } = getTokenFromRequest(req);
    if (!accessToken) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const decoded = verifyToken(accessToken);
    if (!decoded) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    const user = payloadToUser(decoded);
    if (permission && !hasPermission(user, permission)) {
      return res.status(403).json({ error: `Insufficient permissions: ${permission} required` });
    }
    req.user = user;
    return next();
  };
}
