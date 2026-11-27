const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, syncSqlDump } = require('../config/db');
const { getJwtSecret, authenticateToken } = require('../middleware/auth');
const { safeJsonParse } = require('../services/recommendationEngine');

const router = express.Router();

function nowIsoSql() {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

async function recordLoginEvent(user, authProvider) {
  const ts = nowIsoSql();
  const ident = user.username
    ? `@${user.username}`
    : user.line_user_id
    ? user.line_user_id
    : `user#${user.id}`;
  await query('UPDATE users SET auth_provider = ?, last_login_at = ? WHERE id = ?', [
    authProvider,
    ts,
    user.id
  ]);
  await query(
    'INSERT INTO login_logs (user_id, auth_provider, identifier, logged_in_at) VALUES (?, ?, ?, ?)',
    [user.id, authProvider, ident, ts]
  );
  syncSqlDump().catch(() => {});
}

function signUserToken(user) {
  return jwt.sign(
    {
      id: Number(user.id),
      role: user.role,
      authProvider:
        user.role === 'admin' ? 'admin' : user.line_user_id ? 'line' : user.auth_provider || 'local',
      username: user.username || null,
      displayName: user.display_name,
      pictureUrl: user.picture_url || '',
      lineUserId: user.line_user_id || null
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

async function getUserSkinData(userId) {
  const profiles = await query('SELECT * FROM skin_profiles WHERE user_id = ?', [userId]);
  const allergenRows = await query(
    `SELECT ua.ingredient_id, i.name_inci, i.name_th
     FROM user_allergens ua
     JOIN ingredients i ON ua.ingredient_id = i.id
     WHERE ua.user_id = ?`,
    [userId]
  );

  const profile = profiles[0]
    ? {
        skinType: profiles[0].skin_type,
        concerns: safeJsonParse(profiles[0].concerns_json, []),
        budgetTotal: Number(profiles[0].budget_total),
        budgetPerItem: Number(profiles[0].budget_per_item),
        avoidIngredientIds: allergenRows.map((r) => Number(r.ingredient_id)),
        allergensDetail: allergenRows.map((r) => ({
          id: Number(r.ingredient_id),
          name_inci: r.name_inci,
          name_th: r.name_th
        }))
      }
    : null;

  return profile;
}

// 1. Backend Admin Login (admin / 1234)
router.post('/admin/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่านผู้ดูแลระบบ' });
  }

  const users = await query("SELECT * FROM users WHERE username = ? AND role = 'admin'", [username]);
  const admin = users[0];
  if (!admin || !admin.password_hash) {
    return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านผู้ดูแลระบบไม่ถูกต้อง' });
  }

  const valid = await bcrypt.compare(String(password), admin.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านผู้ดูแลระบบไม่ถูกต้อง' });
  }

  await recordLoginEvent(admin, 'admin');
  const token = signUserToken(admin);
  res.json({
    token,
    user: {
      id: Number(admin.id),
      role: admin.role,
      authProvider: 'admin',
      username: admin.username,
      displayName: admin.display_name
    }
  });
});

// 1b. Member Registration (Username + Password)
router.post('/register', async (req, res) => {
  const { username, password, displayName, email = '' } = req.body || {};
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '');
  const cleanName = String(displayName || '').trim() || cleanUser;

  if (cleanUser.length < 3) {
    return res.status(400).json({ error: 'ชื่อผู้ใช้ต้องมีความยาวอย่างน้อย 3 ตัวอักษร' });
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUser)) {
    return res.status(400).json({
      error: 'ชื่อผู้ใช้ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข จุด ขีดกลาง และขีดล่าง'
    });
  }
  if (cleanPass.length < 4) {
    return res.status(400).json({ error: 'รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร' });
  }

  const existing = await query('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', [cleanUser]);
  if (existing.length > 0) {
    return res.status(409).json({ error: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาเลือกชื่อผู้ใช้อื่น' });
  }

  const passwordHash = await bcrypt.hash(cleanPass, 10);
  const ins = await query(
    'INSERT INTO users (role, auth_provider, username, password_hash, display_name, email) VALUES (?, ?, ?, ?, ?, ?)',
    ['member', 'local', cleanUser, passwordHash, cleanName, String(email || '').trim() || null]
  );

  const createdRows = await query('SELECT * FROM users WHERE id = ?', [ins.insertId]);
  const member = createdRows[0];
  await recordLoginEvent(member, 'local');
  const token = signUserToken(member);

  res.status(201).json({
    token,
    user: {
      id: Number(member.id),
      role: member.role,
      authProvider: 'local',
      username: member.username,
      displayName: member.display_name,
      pictureUrl: member.picture_url || '',
      lineUserId: null
    },
    skinProfile: null
  });
});

// 1c. Standard Username + Password Login (Supports Member accounts & Admin account)
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  const cleanUser = String(username || '').trim();
  if (!cleanUser || !password) {
    return res.status(400).json({ error: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' });
  }

  const users = await query('SELECT * FROM users WHERE LOWER(username) = LOWER(?)', [cleanUser]);
  const account = users[0];
  if (!account || !account.password_hash) {
    return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
  }

  const valid = await bcrypt.compare(String(password), account.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
  }

  const provider = account.role === 'admin' ? 'admin' : 'local';
  await recordLoginEvent(account, provider);

  const token = signUserToken(account);
  const skinProfile = account.role === 'member' ? await getUserSkinData(account.id) : null;
  res.json({
    token,
    user: {
      id: Number(account.id),
      role: account.role,
      authProvider: provider,
      username: account.username,
      displayName: account.display_name,
      pictureUrl: account.picture_url || '',
      lineUserId: account.line_user_id || null
    },
    skinProfile
  });
});

function resolveOriginUrls(req) {
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
  const requestOrigin = host ? `${proto}://${host}` : '';
  const vercelOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';

  const frontendUrl =
    process.env.FRONTEND_URL ||
    (process.env.VERCEL ? requestOrigin || vercelOrigin : 'http://localhost:5173');
  const callbackUrl =
    process.env.LINE_CALLBACK_URL ||
    (requestOrigin
      ? `${requestOrigin}/api/auth/line/callback`
      : 'http://localhost:4000/api/auth/line/callback');

  return { frontendUrl, callbackUrl };
}

// 2. LINE Login OAuth 2.0 Redirect
router.get('/line', (req, res) => {
  const channelId = process.env.LINE_CHANNEL_ID;
  const { frontendUrl, callbackUrl } = resolveOriginUrls(req);

  if (!channelId) {
    return res.redirect(`${frontendUrl}/login?error=missing_line_channel_id`);
  }

  const state = crypto.randomBytes(16).toString('hex');
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: channelId,
    redirect_uri: callbackUrl,
    state,
    scope: 'profile openid'
  });

  res.redirect(`https://access.line.me/oauth2/v2.1/authorize?${params.toString()}`);
});

// 3. LINE Login OAuth 2.0 Callback
router.get('/line/callback', async (req, res) => {
  const { code, error, error_description } = req.query;
  const { frontendUrl, callbackUrl } = resolveOriginUrls(req);

  if (error || !code) {
    const msg = encodeURIComponent(error_description || error || 'ยกเลิกการเข้าสู่ระบบด้วย LINE');
    return res.redirect(`${frontendUrl}/login?error=${msg}`);
  }

  try {
    const tokenRes = await fetch('https://api.line.me/oauth2/v2.1/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: String(code),
        redirect_uri: callbackUrl,
        client_id: process.env.LINE_CHANNEL_ID,
        client_secret: process.env.LINE_CHANNEL_SECRET
      })
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      const errMsg = encodeURIComponent(
        tokenData.error_description || tokenData.error || 'ไม่สามารถแลกเปลี่ยน LINE Access Token ได้'
      );
      return res.redirect(`${frontendUrl}/login?error=${errMsg}`);
    }

    const profileRes = await fetch('https://api.line.me/v2/profile', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const lineProfile = await profileRes.json();

    if (!profileRes.ok || !lineProfile.userId) {
      return res.redirect(
        `${frontendUrl}/login?error=${encodeURIComponent('ไม่สามารถดึงข้อมูลโปรไฟล์ LINE ได้')}`
      );
    }

    const existing = await query('SELECT * FROM users WHERE line_user_id = ?', [lineProfile.userId]);
    let member;
    if (existing.length > 0) {
      await query(
        "UPDATE users SET auth_provider = 'line', display_name = ?, picture_url = ? WHERE id = ?",
        [lineProfile.displayName || 'สมาชิก LINE', lineProfile.pictureUrl || '', existing[0].id]
      );
      const updated = await query('SELECT * FROM users WHERE id = ?', [existing[0].id]);
      member = updated[0];
    } else {
      const ins = await query(
        'INSERT INTO users (role, auth_provider, line_user_id, display_name, picture_url) VALUES (?, ?, ?, ?, ?)',
        [
          'member',
          'line',
          lineProfile.userId,
          lineProfile.displayName || 'สมาชิก LINE',
          lineProfile.pictureUrl || ''
        ]
      );
      const created = await query('SELECT * FROM users WHERE id = ?', [ins.insertId]);
      member = created[0];
    }

    await recordLoginEvent(member, 'line');
    const jwtToken = signUserToken(member);
    res.redirect(`${frontendUrl}/auth/callback?token=${encodeURIComponent(jwtToken)}`);
  } catch (err) {
    res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(err.message)}`);
  }
});

// 4. Demo Member Login (For quick testing / grading alongside real LINE Login)
router.post('/demo-member', async (_req, res) => {
  const members = await query("SELECT * FROM users WHERE role = 'member' ORDER BY id ASC LIMIT 1");
  if (members.length === 0) {
    return res.status(404).json({ error: 'ไม่พบบัญชีสมาชิกตัวอย่าง' });
  }
  const member = members[0];
  const provider = member.line_user_id ? 'line' : 'local';
  await recordLoginEvent(member, provider);
  const token = signUserToken(member);
  const skinProfile = await getUserSkinData(member.id);
  res.json({
    token,
    user: {
      id: Number(member.id),
      role: member.role,
      authProvider: provider,
      displayName: member.display_name,
      pictureUrl: member.picture_url || '',
      lineUserId: member.line_user_id
    },
    skinProfile
  });
});

// 5. Current Authenticated User Info
router.get('/me', authenticateToken, async (req, res) => {
  const rows = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  const user = rows[0];
  if (!user) {
    return res.status(404).json({ error: 'ไม่พบบัญชีผู้ใช้งาน' });
  }
  const skinProfile = user.role === 'member' ? await getUserSkinData(user.id) : null;
  res.json({
    user: {
      id: Number(user.id),
      role: user.role,
      authProvider:
        user.role === 'admin' ? 'admin' : user.line_user_id ? 'line' : user.auth_provider || 'local',
      username: user.username || null,
      displayName: user.display_name,
      pictureUrl: user.picture_url || '',
      lineUserId: user.line_user_id || null
    },
    skinProfile
  });
});

module.exports = router;
