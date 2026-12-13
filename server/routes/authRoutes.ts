import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.ts';
import {
  clearSessionCookie,
  createSession,
  deleteSession,
  hashPassword,
  requireAuth,
  setSessionCookie,
  verifyPassword,
  type AuthUser,
} from '../auth.ts';

const router = Router();

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.get('/me', (req, res) => {
  res.json({ user: req.user ?? null });
});

router.get('/admin-status', (_req, res) => {
  const row = db
    .prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'`)
    .get() as { cnt: number };
  res.json({ hasAdmin: row.cnt > 0 });
});

router.post('/admin-setup', (req, res) => {
  const existing = db
    .prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'`)
    .get() as { cnt: number };
  if (existing.cnt > 0) {
    res.status(403).json({ error: 'An administrator account is already configured.' });
    return;
  }

  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const phone = String(req.body?.phone ?? '').trim();

  if (name.length < 2) {
    res.status(400).json({ error: 'Name must be at least 2 characters.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }

  const existingEmail = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
  if (existingEmail) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const info = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, 'admin', ?)`
    )
    .run(name, email, hashPassword(password), phone);

  const userId = Number(info.lastInsertRowid);
  const { token } = createSession(userId);
  setSessionCookie(res, token);

  const user = db
    .prepare(`SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?`)
    .get(userId) as unknown as AuthUser;

  res.status(201).json({ user });
});

router.post('/register', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const phone = String(req.body?.phone ?? '').trim();

  if (name.length < 2) {
    res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }

  const dup = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
  if (dup) {
    res.status(409).json({ error: 'An account with this email is already registered.' });
    return;
  }

  const info = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, 'customer', ?)`
    )
    .run(name, email, hashPassword(password), phone);

  const userId = Number(info.lastInsertRowid);
  const { token } = createSession(userId);
  setSessionCookie(res, token);

  const user = db
    .prepare(`SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?`)
    .get(userId) as unknown as AuthUser;

  res.status(201).json({ user });
});

router.post('/login', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!isValidEmail(email) || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const row = db
    .prepare(
      `SELECT id, name, email, password_hash, role, phone, created_at FROM users WHERE email = ?`
    )
    .get(email) as (AuthUser & { password_hash: string }) | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const { token } = createSession(row.id);
  setSessionCookie(res, token);

  res.json({
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      phone: row.phone,
      created_at: row.created_at,
    },
  });
});

router.post('/logout', (req, res) => {
  if (req.sessionToken) {
    deleteSession(req.sessionToken);
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.post('/forgot-password', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const user = db.prepare(`SELECT id, email FROM users WHERE email = ?`).get(email) as
    | { id: number; email: string }
    | undefined;

  if (!user) {
    // Return uniform success message to prevent account enumeration
    res.json({
      message: 'If an account matches this email, password reset instructions have been prepared.',
    });
    return;
  }

  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  db.prepare(`INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)`).run(
    user.id,
    token,
    expiresAt
  );

  // Without external SMTP configured, expose local reset path in non-production for self-service recovery
  const includeLocalToken = process.env.NODE_ENV !== 'production';
  res.json({
    message: 'If an account matches this email, password reset instructions have been prepared.',
    ...(includeLocalToken ? { resetPath: `/reset-password?token=${token}` } : {}),
  });
});

router.post('/reset-password', (req, res) => {
  const token = String(req.body?.token ?? '').trim();
  const password = String(req.body?.password ?? '');

  if (!token) {
    res.status(400).json({ error: 'Reset token is missing.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters.' });
    return;
  }

  const resetRow = db
    .prepare(
      `SELECT id, user_id, expires_at, used FROM password_resets WHERE token = ?`
    )
    .get(token) as { id: number; user_id: number; expires_at: string; used: number } | undefined;

  if (!resetRow || resetRow.used === 1 || new Date(resetRow.expires_at).getTime() <= Date.now()) {
    res.status(400).json({ error: 'This password reset link is invalid or has expired.' });
    return;
  }

  db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(
    hashPassword(password),
    resetRow.user_id
  );
  db.prepare(`UPDATE password_resets SET used = 1 WHERE id = ?`).run(resetRow.id);
  db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(resetRow.user_id);

  res.json({ message: 'Password updated successfully. You may now sign in.' });
});

router.put('/profile', requireAuth, (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const phone = String(req.body?.phone ?? '').trim();
  const currentPassword = String(req.body?.currentPassword ?? '');
  const newPassword = String(req.body?.newPassword ?? '');

  if (name.length < 2) {
    res.status(400).json({ error: 'Name must be at least 2 characters.' });
    return;
  }

  if (newPassword) {
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    const row = db
      .prepare(`SELECT password_hash FROM users WHERE id = ?`)
      .get(req.user!.id) as { password_hash: string };
    if (!verifyPassword(currentPassword, row.password_hash)) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }
    db.prepare(`UPDATE users SET name = ?, phone = ?, password_hash = ? WHERE id = ?`).run(
      name,
      phone,
      hashPassword(newPassword),
      req.user!.id
    );
  } else {
    db.prepare(`UPDATE users SET name = ?, phone = ? WHERE id = ?`).run(
      name,
      phone,
      req.user!.id
    );
  }

  const updated = db
    .prepare(`SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?`)
    .get(req.user!.id) as unknown as AuthUser;
  res.json({ user: updated });
});

router.get('/addresses', requireAuth, (req, res) => {
  const addresses = db
    .prepare(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC`)
    .all(req.user!.id);
  res.json({ addresses });
});

router.post('/addresses', requireAuth, (req, res) => {
  const fullName = String(req.body?.full_name ?? '').trim();
  const email = String(req.body?.email ?? '').trim();
  const mobile = String(req.body?.mobile_number ?? '').trim();
  const addressLine = String(req.body?.address_line ?? '').trim();
  const city = String(req.body?.city ?? '').trim();
  const state = String(req.body?.state ?? '').trim();
  const pincode = String(req.body?.pincode ?? '').trim();
  const isDefault = req.body?.is_default ? 1 : 0;

  if (!fullName || !email || !mobile || !addressLine || !city || !state || !pincode) {
    res.status(400).json({ error: 'All address fields are required.' });
    return;
  }

  if (isDefault) {
    db.prepare(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`).run(req.user!.id);
  }

  const info = db
    .prepare(
      `INSERT INTO addresses (user_id, full_name, email, mobile_number, address_line, city, state, pincode, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.user!.id, fullName, email, mobile, addressLine, city, state, pincode, isDefault);

  const address = db.prepare(`SELECT * FROM addresses WHERE id = ?`).get(Number(info.lastInsertRowid));
  res.status(201).json({ address });
});

router.delete('/addresses/:id', requireAuth, (req, res) => {
  db.prepare(`DELETE FROM addresses WHERE id = ? AND user_id = ?`).run(
    Number(req.params.id),
    req.user!.id
  );
  res.json({ ok: true });
});

export default router;
