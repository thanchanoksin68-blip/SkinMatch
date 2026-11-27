const express = require('express');
const { query, syncSqlDump } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { loadEnrichedProducts, safeJsonParse } = require('../services/recommendationEngine');

const router = express.Router();

router.use(authenticateToken);
router.use(authorizeRoles('member', 'admin'));

// GET /api/member/profile — Retrieve saved skin profile & allergens
router.get('/profile', async (req, res) => {
  const profiles = await query('SELECT * FROM skin_profiles WHERE user_id = ?', [req.user.id]);
  const allergens = await query(
    `SELECT ua.ingredient_id, i.name_inci, i.name_th
     FROM user_allergens ua
     JOIN ingredients i ON ua.ingredient_id = i.id
     WHERE ua.user_id = ?`,
    [req.user.id]
  );

  if (profiles.length === 0) {
    return res.json({ profile: null });
  }

  res.json({
    profile: {
      skinType: profiles[0].skin_type,
      concerns: safeJsonParse(profiles[0].concerns_json, []),
      budgetTotal: Number(profiles[0].budget_total),
      budgetPerItem: Number(profiles[0].budget_per_item),
      avoidIngredientIds: allergens.map((a) => Number(a.ingredient_id)),
      allergensDetail: allergens
    }
  });
});

// PUT /api/member/profile — Save or update skin profile + allergen list
router.put('/profile', async (req, res) => {
  const {
    skinType = 'normal',
    concerns = [],
    avoidIngredientIds = [],
    budgetTotal = 1500,
    budgetPerItem = 500
  } = req.body || {};

  const existing = await query('SELECT id FROM skin_profiles WHERE user_id = ?', [req.user.id]);
  if (existing.length > 0) {
    await query(
      'UPDATE skin_profiles SET skin_type = ?, concerns_json = ?, budget_total = ?, budget_per_item = ? WHERE user_id = ?',
      [
        skinType,
        JSON.stringify(concerns),
        Number(budgetTotal) || 1500,
        Number(budgetPerItem) || 500,
        req.user.id
      ]
    );
  } else {
    await query(
      'INSERT INTO skin_profiles (user_id, skin_type, concerns_json, budget_total, budget_per_item) VALUES (?, ?, ?, ?, ?)',
      [
        req.user.id,
        skinType,
        JSON.stringify(concerns),
        Number(budgetTotal) || 1500,
        Number(budgetPerItem) || 500
      ]
    );
  }

  await query('DELETE FROM user_allergens WHERE user_id = ?', [req.user.id]);
  const uniqueIds = [...new Set((avoidIngredientIds || []).map(Number).filter(Boolean))];
  for (const ingId of uniqueIds) {
    await query('INSERT INTO user_allergens (user_id, ingredient_id) VALUES (?, ?)', [
      req.user.id,
      ingId
    ]);
  }

  res.json({
    message: 'บันทึกโปรไฟล์สภาพผิวและรายการสารก่อภูมิแพ้เรียบร้อยแล้ว',
    profile: {
      skinType,
      concerns,
      avoidIngredientIds: uniqueIds,
      budgetTotal: Number(budgetTotal) || 1500,
      budgetPerItem: Number(budgetPerItem) || 500
    }
  });
});

// GET /api/member/saved — Retrieve Wishlist + Saved AM/PM Routine
router.get('/saved', async (req, res) => {
  const savedRows = await query(
    'SELECT id, product_id, list_type, created_at FROM saved_items WHERE user_id = ? ORDER BY id ASC',
    [req.user.id]
  );
  const allProducts = await loadEnrichedProducts();
  const productMap = new Map(allProducts.map((p) => [p.id, p]));

  const items = savedRows
    .map((row) => ({
      saved_id: Number(row.id),
      list_type: row.list_type,
      created_at: row.created_at,
      product: productMap.get(Number(row.product_id)) || null
    }))
    .filter((x) => x.product !== null);

  res.json({ items });
});

// POST /api/member/saved — Add product to wishlist / routine_am / routine_pm
router.post('/saved', async (req, res) => {
  const { productId, listType = 'wishlist' } = req.body || {};
  if (!productId) {
    return res.status(400).json({ error: 'กรุณาระบุรหัสสินค้า' });
  }

  const existing = await query(
    'SELECT id FROM saved_items WHERE user_id = ? AND product_id = ? AND list_type = ?',
    [req.user.id, Number(productId), listType]
  );

  if (existing.length > 0) {
    return res.json({ message: 'สินค้านี้อยู่ในรายการของคุณอยู่แล้ว', id: existing[0].id });
  }

  const ins = await query(
    'INSERT INTO saved_items (user_id, product_id, list_type) VALUES (?, ?, ?)',
    [req.user.id, Number(productId), listType]
  );

  res.status(201).json({ message: 'บันทึกรายการสำเร็จ', id: ins.insertId });
});

// POST /api/member/save-routine — Save full recommended routine into AM & PM lists
router.post('/save-routine', async (req, res) => {
  const { productIds = [] } = req.body || {};
  const allProducts = await loadEnrichedProducts();
  const productMap = new Map(allProducts.map((p) => [p.id, p]));

  await query("DELETE FROM saved_items WHERE user_id = ? AND list_type IN ('routine_am', 'routine_pm')", [
    req.user.id
  ]);

  for (const pid of productIds.map(Number)) {
    const prod = productMap.get(pid);
    if (!prod) continue;
    if (prod.usage_time === 'both' || prod.usage_time === 'morning') {
      await query('INSERT INTO saved_items (user_id, product_id, list_type) VALUES (?, ?, ?)', [
        req.user.id,
        pid,
        'routine_am'
      ]);
    }
    if (prod.usage_time === 'both' || prod.usage_time === 'evening') {
      await query('INSERT INTO saved_items (user_id, product_id, list_type) VALUES (?, ?, ?)', [
        req.user.id,
        pid,
        'routine_pm'
      ]);
    }
  }

  res.json({ message: 'บันทึกเซ็ต Skincare Routine เช้า–เย็น เข้าสู่บัญชีของคุณเรียบร้อยแล้ว' });
});

// DELETE /api/member/saved/:id — Remove saved item
router.delete('/saved/:id', async (req, res) => {
  await query('DELETE FROM saved_items WHERE id = ? AND user_id = ?', [
    Number(req.params.id),
    req.user.id
  ]);
  res.json({ message: 'ลบออกจากรายการที่บันทึกแล้ว' });
});

// POST /api/member/reviews — Write product review
router.post('/reviews', async (req, res) => {
  const { productId, rating = 5, skinTypeTag = '', comment = '' } = req.body || {};
  if (!productId || !String(comment).trim()) {
    return res.status(400).json({ error: 'กรุณากรอกข้อความรีวิวผลิตภัณฑ์' });
  }

  const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
  const ins = await query(
    'INSERT INTO reviews (user_id, product_id, rating, skin_type_tag, comment) VALUES (?, ?, ?, ?, ?)',
    [req.user.id, Number(productId), safeRating, String(skinTypeTag).trim(), String(comment).trim()]
  );

  res.status(201).json({ message: 'บันทึกรีวิวของคุณเรียบร้อยแล้ว', id: ins.insertId });
});

// DELETE /api/member/reviews/:id — Delete own review
router.delete('/reviews/:id', async (req, res) => {
  const reviewId = Number(req.params.id);
  if (req.user.role === 'admin') {
    await query('DELETE FROM reviews WHERE id = ?', [reviewId]);
  } else {
    await query('DELETE FROM reviews WHERE id = ? AND user_id = ?', [reviewId, req.user.id]);
  }
  res.json({ message: 'ลบรีวิวเรียบร้อยแล้ว' });
});

// PUT /api/member/site-review — Create or update logged-in member's single website review
router.put('/site-review', async (req, res) => {
  const { rating = 5, highlightTag = '', skinTypeTag = '', comment = '' } = req.body || {};
  const cleanComment = String(comment).trim();
  if (cleanComment.length < 4) {
    return res.status(400).json({ error: 'กรุณากรอกข้อความรีวิวเว็บไซต์อย่างน้อย 4 ตัวอักษร' });
  }
  if (cleanComment.length > 600) {
    return res.status(400).json({ error: 'ข้อความรีวิวต้องไม่เกิน 600 ตัวอักษร' });
  }

  const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
  const safeHighlight = String(highlightTag || '').trim().slice(0, 100);
  const safeSkinTag = String(skinTypeTag || '').trim().slice(0, 60);

  const existing = await query('SELECT id FROM site_reviews WHERE user_id = ?', [req.user.id]);
  let reviewId;
  let updated = false;

  if (existing.length > 0) {
    reviewId = Number(existing[0].id);
    updated = true;
    await query(
      `UPDATE site_reviews
       SET rating = ?, highlight_tag = ?, skin_type_tag = ?, comment = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [safeRating, safeHighlight, safeSkinTag, cleanComment, reviewId]
    );
  } else {
    const ins = await query(
      `INSERT INTO site_reviews (user_id, rating, highlight_tag, skin_type_tag, comment)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user.id, safeRating, safeHighlight, safeSkinTag, cleanComment]
    );
    reviewId = ins.insertId;
  }

  await syncSqlDump();
  res.status(updated ? 200 : 201).json({
    id: reviewId,
    updated,
    message: updated ? 'อัปเดตรีวิวเว็บไซต์ของคุณเรียบร้อยแล้ว' : 'ขอบคุณสำหรับรีวิวเว็บไซต์ SkinMatch!'
  });
});

// DELETE /api/member/site-review — Delete logged-in member's own website review
router.delete('/site-review', async (req, res) => {
  await query('DELETE FROM site_reviews WHERE user_id = ?', [req.user.id]);
  await syncSqlDump();
  res.json({ message: 'ลบรีวิวเว็บไซต์ของคุณเรียบร้อยแล้ว' });
});

module.exports = router;
