const fs = require('fs');
const path = require('path');
const express = require('express');
const { query, getDbState, initMySQL, syncSqlDump } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { loadEnrichedProducts, safeJsonParse } = require('../services/recommendationEngine');

const router = express.Router();

// Enforce Admin-only RBAC on every route in this module
router.use(authenticateToken);
router.use(authorizeRoles('admin'));

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDays(dateStr, deltaDays) {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + deltaDays);
  return formatLocalDate(dt);
}

function diffDaysInclusive(fromStr, toStr) {
  const a = parseLocalDate(fromStr);
  const b = parseLocalDate(toStr);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((b.getTime() - a.getTime()) / msPerDay) + 1;
}

function toLocalDateKey(val) {
  if (!val) return null;
  if (val instanceof Date) {
    return formatLocalDate(val);
  }
  const s = String(val).trim();
  if (s.includes('T') && (s.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(s))) {
    const parsed = new Date(s);
    if (!Number.isNaN(parsed.getTime())) {
      return formatLocalDate(parsed);
    }
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    return s.slice(0, 10);
  }
  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? null : formatLocalDate(parsed);
}

function resolveDashboardPeriod(reqQuery = {}) {
  const today = formatLocalDate(new Date());
  const rawRange = String(reqQuery.range || '7d').toLowerCase();
  const rawFrom = String(reqQuery.from || '').trim();
  const rawTo = String(reqQuery.to || '').trim();

  let preset = '7d';
  let from = addDays(today, -6);
  let to = today;

  if (rawRange === '30d') {
    preset = '30d';
    from = addDays(today, -29);
    to = today;
  } else if (rawRange === 'custom' && ISO_DATE_RE.test(rawFrom) && ISO_DATE_RE.test(rawTo)) {
    preset = 'custom';
    from = rawFrom <= rawTo ? rawFrom : rawTo;
    to = rawFrom <= rawTo ? rawTo : rawFrom;
    if (diffDaysInclusive(from, to) > 366) {
      from = addDays(to, -365);
    }
  } else if (ISO_DATE_RE.test(rawFrom) && ISO_DATE_RE.test(rawTo) && rawRange !== '7d') {
    preset = 'custom';
    from = rawFrom <= rawTo ? rawFrom : rawTo;
    to = rawFrom <= rawTo ? rawTo : rawFrom;
    if (diffDaysInclusive(from, to) > 366) {
      from = addDays(to, -365);
    }
  }

  const days = Math.max(1, diffDaysInclusive(from, to));
  const prevTo = addDays(from, -1);
  const prevFrom = addDays(prevTo, -(days - 1));

  return { preset, from, to, days, prevFrom, prevTo };
}

// GET /api/admin/dashboard — Summary KPIs, Period Analytics, Daily Series & Health
router.get('/dashboard', async (req, res) => {
  const period = resolveDashboardPeriod(req.query);
  const queryStart = `${period.prevFrom} 00:00:00`;
  const queryEnd = `${period.to} 23:59:59`;

  const [
    prodCntRows,
    ingCntRows,
    allergenCntRows,
    memberCntRows,
    lineCntRows,
    localCntRows,
    adminCntRows,
    revCntRows,
    logCntRows,
    savedCntRows,
    skinBreakdown,
    topAllergens,
    stepBreakdown,
    periodLoginRows,
    periodUserRows,
    periodReviewRows,
    periodSavedRows,
    recentLogins
  ] = await Promise.all([
    query('SELECT COUNT(*) as cnt FROM products'),
    query('SELECT COUNT(*) as cnt FROM ingredients'),
    query('SELECT COUNT(*) as cnt FROM ingredients WHERE is_common_allergen = 1'),
    query("SELECT COUNT(*) as cnt FROM users WHERE role = 'member'"),
    query("SELECT COUNT(*) as cnt FROM users WHERE role = 'member' AND auth_provider = 'line'"),
    query("SELECT COUNT(*) as cnt FROM users WHERE role = 'member' AND auth_provider = 'local'"),
    query("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'"),
    query('SELECT COUNT(*) as cnt FROM reviews'),
    query('SELECT COUNT(*) as cnt FROM login_logs'),
    query('SELECT COUNT(*) as cnt FROM saved_items'),
    query('SELECT skin_type, COUNT(*) as count FROM skin_profiles GROUP BY skin_type'),
    query(
      `SELECT i.id, i.name_th, i.name_inci, COUNT(ua.id) as user_count
       FROM ingredients i
       LEFT JOIN user_allergens ua ON i.id = ua.ingredient_id
       WHERE i.is_common_allergen = 1
       GROUP BY i.id, i.name_th, i.name_inci
       ORDER BY user_count DESC, i.id ASC
       LIMIT 6`
    ),
    query(
      'SELECT step_category, COUNT(*) as count, ROUND(AVG(price)) as avg_price FROM products GROUP BY step_category'
    ),
    query(
      `SELECT l.id, l.user_id, l.auth_provider, l.logged_in_at, u.role
       FROM login_logs l
       JOIN users u ON l.user_id = u.id
       WHERE l.logged_in_at >= ? AND l.logged_in_at <= ?`,
      [queryStart, queryEnd]
    ),
    query(
      `SELECT id, role, auth_provider, created_at
       FROM users
       WHERE role = 'member' AND created_at >= ? AND created_at <= ?`,
      [queryStart, queryEnd]
    ),
    query(
      `SELECT id, created_at
       FROM reviews
       WHERE created_at >= ? AND created_at <= ?`,
      [queryStart, queryEnd]
    ),
    query(
      `SELECT id, created_at
       FROM saved_items
       WHERE created_at >= ? AND created_at <= ?`,
      [queryStart, queryEnd]
    ),
    query(
      `SELECT l.id, l.user_id, l.auth_provider, l.identifier, l.logged_in_at,
              u.display_name, u.role
       FROM login_logs l
       JOIN users u ON l.user_id = u.id
       WHERE l.logged_in_at >= ? AND l.logged_in_at <= ?
       ORDER BY l.logged_in_at DESC, l.id DESC
       LIMIT 12`,
      [`${period.from} 00:00:00`, queryEnd]
    )
  ]);

  // Build daily map for selected period [period.from .. period.to]
  const dailyMap = new Map();
  for (let i = 0; i < period.days; i += 1) {
    const dateKey = addDays(period.from, i);
    dailyMap.set(dateKey, {
      date: dateKey,
      logins: 0,
      lineLogins: 0,
      localLogins: 0,
      adminLogins: 0,
      newMembers: 0,
      reviews: 0,
      savedItems: 0
    });
  }

  let periodLogins = 0;
  let periodMemberLogins = 0;
  let periodAdminLogins = 0;
  let periodLineLogins = 0;
  let periodLocalLogins = 0;
  let prevLogins = 0;
  const activeUserIds = new Set();

  for (const row of periodLoginRows) {
    const key = toLocalDateKey(row.logged_in_at);
    if (!key) continue;
    if (key >= period.from && key <= period.to) {
      periodLogins += 1;
      activeUserIds.add(Number(row.user_id));
      const bucket = dailyMap.get(key);
      if (bucket) bucket.logins += 1;

      if (row.role === 'admin' || row.auth_provider === 'admin') {
        periodAdminLogins += 1;
        if (bucket) bucket.adminLogins += 1;
      } else {
        periodMemberLogins += 1;
        if (row.auth_provider === 'line') {
          periodLineLogins += 1;
          if (bucket) bucket.lineLogins += 1;
        } else {
          periodLocalLogins += 1;
          if (bucket) bucket.localLogins += 1;
        }
      }
    } else if (key >= period.prevFrom && key <= period.prevTo) {
      prevLogins += 1;
    }
  }

  let periodNewMembers = 0;
  let periodNewLineMembers = 0;
  let periodNewLocalMembers = 0;
  let prevNewMembers = 0;

  for (const row of periodUserRows) {
    const key = toLocalDateKey(row.created_at);
    if (!key) continue;
    if (key >= period.from && key <= period.to) {
      periodNewMembers += 1;
      if (row.auth_provider === 'line') periodNewLineMembers += 1;
      else periodNewLocalMembers += 1;
      const bucket = dailyMap.get(key);
      if (bucket) bucket.newMembers += 1;
    } else if (key >= period.prevFrom && key <= period.prevTo) {
      prevNewMembers += 1;
    }
  }

  let periodReviews = 0;
  let prevReviews = 0;
  for (const row of periodReviewRows) {
    const key = toLocalDateKey(row.created_at);
    if (!key) continue;
    if (key >= period.from && key <= period.to) {
      periodReviews += 1;
      const bucket = dailyMap.get(key);
      if (bucket) bucket.reviews += 1;
    } else if (key >= period.prevFrom && key <= period.prevTo) {
      prevReviews += 1;
    }
  }

  let periodSavedItems = 0;
  let prevSavedItems = 0;
  for (const row of periodSavedRows) {
    const key = toLocalDateKey(row.created_at);
    if (!key) continue;
    if (key >= period.from && key <= period.to) {
      periodSavedItems += 1;
      const bucket = dailyMap.get(key);
      if (bucket) bucket.savedItems += 1;
    } else if (key >= period.prevFrom && key <= period.prevTo) {
      prevSavedItems += 1;
    }
  }

  res.json({
    period,
    stats: {
      totalProducts: Number(prodCntRows[0].cnt),
      totalIngredients: Number(ingCntRows[0].cnt),
      totalCommonAllergens: Number(allergenCntRows[0].cnt),
      totalMembers: Number(memberCntRows[0].cnt),
      lineMembers: Number(lineCntRows[0].cnt),
      localMembers: Number(localCntRows[0].cnt),
      adminUsers: Number(adminCntRows[0].cnt),
      totalReviews: Number(revCntRows[0].cnt),
      totalLogins: Number(logCntRows[0].cnt),
      totalSavedItems: Number(savedCntRows[0].cnt),
      periodLogins,
      periodMemberLogins,
      periodAdminLogins,
      periodLineLogins,
      periodLocalLogins,
      periodNewMembers,
      periodNewLineMembers,
      periodNewLocalMembers,
      periodReviews,
      periodSavedItems,
      periodActiveUsers: activeUserIds.size,
      previous: {
        logins: prevLogins,
        newMembers: prevNewMembers,
        reviews: prevReviews,
        savedItems: prevSavedItems
      }
    },
    dailySeries: Array.from(dailyMap.values()),
    skinBreakdown: skinBreakdown.map((s) => ({
      skin_type: s.skin_type,
      count: Number(s.count)
    })),
    topAllergens: topAllergens.map((a) => ({
      id: Number(a.id),
      name_th: a.name_th,
      name_inci: a.name_inci,
      user_count: Number(a.user_count)
    })),
    stepBreakdown: stepBreakdown.map((s) => ({
      step_category: s.step_category,
      count: Number(s.count),
      avg_price: Number(s.avg_price)
    })),
    recentLogins: recentLogins.map((l) => ({
      id: Number(l.id),
      user_id: Number(l.user_id),
      display_name: l.display_name,
      role: l.role,
      auth_provider: l.auth_provider,
      identifier: l.identifier,
      logged_in_at: l.logged_in_at
    })),
    dbState: getDbState()
  });
});

// POST /api/admin/reconnect-mysql — Retry connecting to XAMPP / MySQL Port 3307
router.post('/reconnect-mysql', async (_req, res) => {
  try {
    await initMySQL();
    res.json({
      connected: true,
      message: 'เชื่อมต่อฐานข้อมูล MySQL พอร์ต 3307 (skincare_db) สำเร็จแล้ว',
      dbState: getDbState()
    });
  } catch (err) {
    res.status(400).json({
      connected: false,
      error: err.message,
      dbState: getDbState()
    });
  }
});

// POST /api/admin/upload-image — Upload product image (local disk in dev, inline Data URL on Vercel serverless)
router.post('/upload-image', async (req, res) => {
  const { filename = 'product.jpg', dataUrl = '' } = req.body || {};
  const match = String(dataUrl).match(/^data:image\/(png|jpe?g|webp|avif);base64,(.+)$/i);
  if (!match) {
    return res
      .status(400)
      .json({ error: 'รองรับเฉพาะไฟล์รูปภาพ PNG, JPG, WEBP หรือ AVIF เท่านั้น' });
  }

  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const safeBase =
    path
      .basename(filename, path.extname(filename))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40) || 'product';
  const storedName = `${safeBase}_${Date.now()}.${ext}`;

  // Vercel serverless filesystem is read-only: store validated Data URL directly in DB (MEDIUMTEXT)
  if (process.env.VERCEL) {
    if (String(dataUrl).length > 3 * 1024 * 1024) {
      return res
        .status(400)
        .json({ error: 'ไฟล์รูปภาพใหญ่เกิน 2MB กรุณาย่อขนาดรูปก่อนอัปโหลด หรือใช้ลิงก์ URL รูปภาพ' });
    }
    return res.status(201).json({ imageUrl: String(dataUrl), filename: storedName });
  }

  const uploadDir = path.join(__dirname, '../../public/uploads/products');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const buffer = Buffer.from(match[2], 'base64');
  fs.writeFileSync(path.join(uploadDir, storedName), buffer);

  // Also mirror into frontend/public/uploads/products if present so Vite serves it too
  const frontendUploadDir = path.join(__dirname, '../../../frontend/public/uploads/products');
  if (fs.existsSync(frontendUploadDir)) {
    fs.writeFileSync(path.join(frontendUploadDir, storedName), buffer);
  }

  const imageUrl = `/uploads/products/${storedName}`;
  res.status(201).json({ imageUrl, filename: storedName });
});

// GET /api/admin/products — Full product list for admin table
router.get('/products', async (_req, res) => {
  const products = await loadEnrichedProducts();
  res.json({ products });
});

// POST /api/admin/products — Create new skincare product
router.post('/products', async (req, res) => {
  const {
    name,
    brand,
    step_category = 'serum',
    usage_time = 'both',
    price = 390,
    volume_ml = 30,
    texture = '',
    accent_color = '#2F5D50',
    image_url = '',
    suitable_skin_types = ['normal'],
    target_concerns = [],
    description = '',
    full_inci = '',
    external_url = 'https://www.watsons.co.th',
    ingredient_ids = []
  } = req.body || {};

  if (!name || !brand) {
    return res.status(400).json({ error: 'กรุณาระบุชื่อผลิตภัณฑ์และแบรนด์' });
  }

  const ins = await query(
    `INSERT INTO products (name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      brand,
      step_category,
      usage_time,
      Number(price) || 0,
      Number(volume_ml) || 30,
      texture,
      accent_color,
      image_url,
      JSON.stringify(suitable_skin_types),
      JSON.stringify(target_concerns),
      description,
      full_inci,
      external_url
    ]
  );

  const productId = ins.insertId;
  for (const ingId of [...new Set((ingredient_ids || []).map(Number).filter(Boolean))]) {
    await query(
      'INSERT INTO product_ingredients (product_id, ingredient_id, is_key_active) VALUES (?, ?, 1)',
      [productId, ingId]
    );
  }

  await syncSqlDump();
  res.status(201).json({ message: 'เพิ่มผลิตภัณฑ์สกินแคร์ใหม่เรียบร้อยแล้ว', id: productId });
});

// PUT /api/admin/products/:id — Update product & ingredient relations
router.put('/products/:id', async (req, res) => {
  const productId = Number(req.params.id);
  const {
    name,
    brand,
    step_category = 'serum',
    usage_time = 'both',
    price = 390,
    volume_ml = 30,
    texture = '',
    accent_color = '#2F5D50',
    image_url = '',
    suitable_skin_types = ['normal'],
    target_concerns = [],
    description = '',
    full_inci = '',
    external_url = '',
    ingredient_ids = []
  } = req.body || {};

  await query(
    `UPDATE products
     SET name = ?, brand = ?, step_category = ?, usage_time = ?, price = ?, volume_ml = ?,
         texture = ?, accent_color = ?, image_url = ?, suitable_skin_types = ?,
         target_concerns = ?, description = ?, full_inci = ?, external_url = ?
     WHERE id = ?`,
    [
      name,
      brand,
      step_category,
      usage_time,
      Number(price) || 0,
      Number(volume_ml) || 30,
      texture,
      accent_color,
      image_url,
      JSON.stringify(suitable_skin_types),
      JSON.stringify(target_concerns),
      description,
      full_inci,
      external_url,
      productId
    ]
  );

  await query('DELETE FROM product_ingredients WHERE product_id = ?', [productId]);
  for (const ingId of [...new Set((ingredient_ids || []).map(Number).filter(Boolean))]) {
    await query(
      'INSERT INTO product_ingredients (product_id, ingredient_id, is_key_active) VALUES (?, ?, 1)',
      [productId, ingId]
    );
  }

  await syncSqlDump();
  res.json({ message: 'อัปเดตข้อมูลผลิตภัณฑ์เรียบร้อยแล้ว' });
});

// DELETE /api/admin/products/:id — Cascade Delete product & all linked relations in DB
router.delete('/products/:id', async (req, res) => {
  const productId = Number(req.params.id);
  const [piCnt] = await query('SELECT COUNT(*) as cnt FROM product_ingredients WHERE product_id = ?', [
    productId
  ]);
  const [siCnt] = await query('SELECT COUNT(*) as cnt FROM saved_items WHERE product_id = ?', [
    productId
  ]);
  const [rvCnt] = await query('SELECT COUNT(*) as cnt FROM reviews WHERE product_id = ?', [productId]);

  // Deleting parent row triggers ON DELETE CASCADE on product_ingredients, saved_items, and reviews
  await query('DELETE FROM products WHERE id = ?', [productId]);
  await syncSqlDump();

  res.json({
    message: `ลบผลิตภัณฑ์เรียบร้อยแล้ว (Cascade ลบข้อมูลที่ผูกอยู่: ความสัมพันธ์ส่วนผสม ${Number(piCnt.cnt)}, Routine ที่บันทึก ${Number(siCnt.cnt)}, รีวิว ${Number(rvCnt.cnt)} รายการ)`,
    cascaded: {
      productIngredients: Number(piCnt.cnt),
      savedItems: Number(siCnt.cnt),
      reviews: Number(rvCnt.cnt)
    }
  });
});

// POST /api/admin/ingredients — Add new INCI ingredient / allergen
router.post('/ingredients', async (req, res) => {
  const {
    name_inci,
    name_th,
    category = 'active',
    is_common_allergen = false,
    irritation_level = 'low',
    benefits_desc = '',
    good_for_concerns = []
  } = req.body || {};

  if (!name_inci || !name_th) {
    return res.status(400).json({ error: 'กรุณาระบุชื่อส่วนผสม (INCI) และชื่อภาษาไทย' });
  }

  const ins = await query(
    `INSERT INTO ingredients (name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      name_inci,
      name_th,
      category,
      is_common_allergen ? 1 : 0,
      irritation_level,
      benefits_desc,
      JSON.stringify(good_for_concerns)
    ]
  );

  await syncSqlDump();
  res.status(201).json({ message: 'เพิ่มข้อมูลส่วนผสมเรียบร้อยแล้ว', id: ins.insertId });
});

// PUT /api/admin/ingredients/:id — Update ingredient / allergen status
router.put('/ingredients/:id', async (req, res) => {
  const ingId = Number(req.params.id);
  const {
    name_inci,
    name_th,
    category = 'active',
    is_common_allergen = false,
    irritation_level = 'low',
    benefits_desc = '',
    good_for_concerns = []
  } = req.body || {};

  await query(
    `UPDATE ingredients
     SET name_inci = ?, name_th = ?, category = ?, is_common_allergen = ?,
         irritation_level = ?, benefits_desc = ?, good_for_concerns = ?
     WHERE id = ?`,
    [
      name_inci,
      name_th,
      category,
      is_common_allergen ? 1 : 0,
      irritation_level,
      benefits_desc,
      JSON.stringify(good_for_concerns),
      ingId
    ]
  );

  await syncSqlDump();
  res.json({ message: 'อัปเดตข้อมูลส่วนผสมเรียบร้อยแล้ว' });
});

// DELETE /api/admin/ingredients/:id — Cascade Delete ingredient & all linked relations in DB
router.delete('/ingredients/:id', async (req, res) => {
  const ingId = Number(req.params.id);
  const [piCnt] = await query(
    'SELECT COUNT(*) as cnt FROM product_ingredients WHERE ingredient_id = ?',
    [ingId]
  );
  const [uaCnt] = await query('SELECT COUNT(*) as cnt FROM user_allergens WHERE ingredient_id = ?', [
    ingId
  ]);

  // Deleting parent row triggers ON DELETE CASCADE on product_ingredients and user_allergens
  await query('DELETE FROM ingredients WHERE id = ?', [ingId]);
  await syncSqlDump();

  res.json({
    message: `ลบส่วนผสมเรียบร้อยแล้ว (Cascade ลบความสัมพันธ์ในสินค้า ${Number(piCnt.cnt)} รายการ และโปรไฟล์สารแพ้ผู้ใช้ ${Number(uaCnt.cnt)} รายการ)`,
    cascaded: {
      productIngredients: Number(piCnt.cnt),
      userAllergens: Number(uaCnt.cnt)
    }
  });
});

// GET /api/admin/users — View registered users separated by Login Channel + Login Audit Logs
router.get('/users', async (_req, res) => {
  const users = await query(
    `SELECT u.id, u.role, u.auth_provider, u.username, u.line_user_id, u.display_name,
            u.picture_url, u.email, u.last_login_at, u.created_at,
            sp.skin_type, sp.concerns_json, sp.budget_total,
            (SELECT COUNT(*) FROM saved_items s WHERE s.user_id = u.id) as saved_count,
            (SELECT COUNT(*) FROM reviews r WHERE r.user_id = u.id) as review_count,
            (SELECT COUNT(*) FROM login_logs l WHERE l.user_id = u.id) as login_count
     FROM users u
     LEFT JOIN skin_profiles sp ON u.id = sp.user_id
     ORDER BY u.id ASC`
  );
  const allergens = await query(
    `SELECT ua.user_id, i.name_th
     FROM user_allergens ua
     JOIN ingredients i ON ua.ingredient_id = i.id`
  );
  const loginLogs = await query(
    `SELECT l.id, l.user_id, l.auth_provider, l.identifier, l.logged_in_at,
            u.display_name, u.role
     FROM login_logs l
     JOIN users u ON l.user_id = u.id
     ORDER BY l.id DESC
     LIMIT 25`
  );

  const algMap = new Map();
  for (const a of allergens) {
    if (!algMap.has(Number(a.user_id))) algMap.set(Number(a.user_id), []);
    algMap.get(Number(a.user_id)).push(a.name_th);
  }

  res.json({
    users: users.map((u) => {
      const provider =
        u.role === 'admin' ? 'admin' : u.line_user_id ? 'line' : u.auth_provider || 'local';
      return {
        id: Number(u.id),
        role: u.role,
        auth_provider: provider,
        username: u.username || null,
        line_user_id: u.line_user_id || null,
        display_name: u.display_name,
        picture_url: u.picture_url || '',
        email: u.email || null,
        last_login_at: u.last_login_at || u.created_at,
        created_at: u.created_at,
        skin_type: u.skin_type || null,
        concerns: safeJsonParse(u.concerns_json, []),
        budget_total: u.budget_total ? Number(u.budget_total) : null,
        allergens: algMap.get(Number(u.id)) || [],
        saved_count: Number(u.saved_count || 0),
        review_count: Number(u.review_count || 0),
        login_count: Number(u.login_count || 0)
      };
    }),
    loginLogs: loginLogs.map((l) => ({
      id: Number(l.id),
      user_id: Number(l.user_id),
      display_name: l.display_name,
      role: l.role,
      auth_provider: l.auth_provider,
      identifier: l.identifier,
      logged_in_at: l.logged_in_at
    }))
  });
});

// DELETE /api/admin/users/:id — Cascade Delete user & all child records (skin_profiles, user_allergens, saved_items, reviews, login_logs)
router.delete('/users/:id', async (req, res) => {
  const targetId = Number(req.params.id);
  if (targetId === Number(req.user.id)) {
    return res.status(400).json({ error: 'ไม่สามารถลบบัญชีผู้ดูแลระบบที่กำลังใช้งานอยู่ได้' });
  }

  const targetRows = await query('SELECT id, role, display_name FROM users WHERE id = ?', [targetId]);
  if (targetRows.length === 0) {
    return res.status(404).json({ error: 'ไม่พบบัญชีผู้ใช้งานที่ต้องการลบ' });
  }
  if (targetRows[0].role === 'admin') {
    return res.status(400).json({ error: 'ไม่อนุญาตให้ลบบัญชีผู้ดูแลระบบหลัก' });
  }

  const [spCnt] = await query('SELECT COUNT(*) as cnt FROM skin_profiles WHERE user_id = ?', [
    targetId
  ]);
  const [uaCnt] = await query('SELECT COUNT(*) as cnt FROM user_allergens WHERE user_id = ?', [
    targetId
  ]);
  const [siCnt] = await query('SELECT COUNT(*) as cnt FROM saved_items WHERE user_id = ?', [
    targetId
  ]);
  const [rvCnt] = await query('SELECT COUNT(*) as cnt FROM reviews WHERE user_id = ?', [targetId]);
  const [lgCnt] = await query('SELECT COUNT(*) as cnt FROM login_logs WHERE user_id = ?', [
    targetId
  ]);

  // Deleting parent user row triggers ON DELETE CASCADE across all 5 linked tables
  await query('DELETE FROM users WHERE id = ?', [targetId]);
  await syncSqlDump();

  res.json({
    message: `ลบบัญชี "${targetRows[0].display_name}" เรียบร้อยแล้ว (Cascade ลบข้อมูลที่ผูกอยู่: โปรไฟล์ผิว ${Number(spCnt.cnt)}, สารแพ้ ${Number(uaCnt.cnt)}, Routine ${Number(siCnt.cnt)}, รีวิว ${Number(rvCnt.cnt)}, ประวัติล็อกอิน ${Number(lgCnt.cnt)} รายการ)`,
    cascaded: {
      skinProfiles: Number(spCnt.cnt),
      userAllergens: Number(uaCnt.cnt),
      savedItems: Number(siCnt.cnt),
      reviews: Number(rvCnt.cnt),
      loginLogs: Number(lgCnt.cnt)
    }
  });
});

// GET /api/admin/reviews & DELETE /api/admin/reviews/:id
router.get('/reviews', async (_req, res) => {
  const reviews = await query(
    `SELECT r.id, r.rating, r.skin_type_tag, r.comment, r.created_at,
            u.display_name, u.auth_provider, u.line_user_id, u.username,
            p.name as product_name, p.brand as product_brand
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     JOIN products p ON r.product_id = p.id
     ORDER BY r.id DESC`
  );
  res.json({ reviews });
});

router.delete('/reviews/:id', async (req, res) => {
  await query('DELETE FROM reviews WHERE id = ?', [Number(req.params.id)]);
  await syncSqlDump();
  res.json({ message: 'ลบรีวิวออกจากฐานข้อมูลเรียบร้อยแล้ว' });
});

// GET /api/admin/site-reviews & DELETE /api/admin/site-reviews/:id
router.get('/site-reviews', async (_req, res) => {
  const siteReviews = await query(
    `SELECT sr.id, sr.user_id, sr.rating, sr.highlight_tag, sr.skin_type_tag, sr.comment,
            sr.created_at, sr.updated_at,
            u.display_name, u.auth_provider, u.line_user_id, u.username
     FROM site_reviews sr
     JOIN users u ON sr.user_id = u.id
     ORDER BY sr.updated_at DESC, sr.id DESC`
  );
  res.json({ siteReviews });
});

router.delete('/site-reviews/:id', async (req, res) => {
  await query('DELETE FROM site_reviews WHERE id = ?', [Number(req.params.id)]);
  await syncSqlDump();
  res.json({ message: 'ลบรีวิวเว็บไซต์ออกจากฐานข้อมูลเรียบร้อยแล้ว' });
});

module.exports = router;
