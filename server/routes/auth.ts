import { Router } from 'express';
import crypto from 'node:crypto';
import { createAdminClient } from '../lib/supabase.js';
import {
  clearAuthCookies,
  generateAuthTokens,
  getTokenFromRequest,
  hashPassword,
  setAuthCookies,
  signingPayload,
  verifyPassword,
  verifyToken,
} from '../lib/jwt.js';
import { normalizePermissions, requireAuth } from '../lib/rbac.js';
import { sendMail } from '../lib/email.js';
import { env } from '../lib/env.js';
import { isDbUnreachable, localStore } from '../lib/local-store.js';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const supabase = createAdminClient();
    const { data: dbUser, error } = await supabase
      .from('admin_users')
      .select('id, email, name, role, password_hash, permissions, is_active')
      .ilike('email', email)
      .maybeSingle();

    let user = dbUser;
    let usingLocal = false;

    if (error) {
      if (isDbUnreachable(error)) {
        usingLocal = true;
        user = localStore.users.find((u) => u.email.toLowerCase() === email) || null;
      } else {
        return res.status(503).json({ error: `Database error: ${error.message}` });
      }
    }

    if (!user || user.is_active === false) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role || 'admin',
      name: user.name || user.email,
      permissions: normalizePermissions(user.permissions),
    };

    const { accessToken, refreshToken } = generateAuthTokens(payload);
    setAuthCookies(res, accessToken, refreshToken);

    if (!usingLocal) {
      await supabase
        .from('admin_users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', user.id);
    }

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        permissions: payload.permissions,
      },
    });
  } catch (err) {
    console.error('[auth/login]', err);
    return res.status(500).json({ error: 'Login failed' });
  }
});

authRouter.post('/logout', (_req, res) => {
  clearAuthCookies(res);
  return res.json({ success: true });
});

authRouter.get('/me', requireAuth(), (req, res) => {
  return res.json({ user: req.user });
});

authRouter.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = getTokenFromRequest(req);
    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token missing' });
    }
    const decoded = verifyToken(refreshToken);
    if (!decoded) {
      clearAuthCookies(res);
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }
    // Strip exp / iat / nbf before re-signing!
    const clean = signingPayload(decoded);
    const tokens = generateAuthTokens(clean);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return res.json({ success: true, user: clean });
  } catch (err) {
    console.error('[auth/refresh]', err);
    return res.status(401).json({ error: 'Session refresh failed' });
  }
});

authRouter.post('/forgot-password', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const supabase = createAdminClient();
    const { data: user } = await supabase
      .from('admin_users')
      .select('id, email, name')
      .ilike('email', email)
      .maybeSingle();

    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      await supabase.from('admin_users').update({
        reset_token: token,
        reset_token_expires: expiresAt,
      }).eq('id', user.id);

      const resetUrl = `${env.SITE_URL}/admin/reset-password?token=${token}`;
      await sendMail({
        to: user.email,
        subject: 'Sacred Kingdom Travel — Password Reset',
        html: `<p>Hello ${user.name || 'Team'},</p><p>Reset your admin password here: <a href="${resetUrl}">${resetUrl}</a></p>`,
      });
    }
    return res.json({ success: true, message: 'If that account exists, a reset link has been sent.' });
  } catch (err) {
    console.error('[auth/forgot-password]', err);
    return res.status(500).json({ error: 'Failed to process request' });
  }
});

authRouter.post('/reset-password', async (req, res) => {
  try {
    const token = String(req.body?.token || '').trim();
    const password = String(req.body?.password || '');
    if (!token || password.length < 8) {
      return res.status(400).json({ error: 'Valid token and password (min 8 chars) required' });
    }
    const supabase = createAdminClient();
    const { data: user } = await supabase
      .from('admin_users')
      .select('id, reset_token_expires')
      .eq('reset_token', token)
      .maybeSingle();

    if (!user || (user.reset_token_expires && new Date(user.reset_token_expires) < new Date())) {
      return res.status(400).json({ error: 'Reset token is invalid or expired' });
    }

    const password_hash = await hashPassword(password);
    await supabase
      .from('admin_users')
      .update({ password_hash, reset_token: null, reset_token_expires: null })
      .eq('id', user.id);

    return res.json({ success: true });
  } catch (err) {
    console.error('[auth/reset-password]', err);
    return res.status(500).json({ error: 'Failed to reset password' });
  }
});
