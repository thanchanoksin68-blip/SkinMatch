const express = require('express');
const { query } = require('../config/db');
const { optionalAuth } = require('../middleware/auth');
const {
  loadEnrichedProducts,
  scoreProduct,
  safeJsonParse
} = require('../services/recommendationEngine');

const router = express.Router();

// GET /api/products — Public catalog (enriched with personal allergen safety if Member is logged in)
router.get('/products', optionalAuth, async (req, res) => {
  const { step, skinType, search, maxPrice, safeOnly } = req.query;
  let products = await loadEnrichedProducts();

  // If logged in as member, load their skin profile & allergens to annotate every product card!
  let memberCriteria = null;
  if (req.user && req.user.role === 'member' && req.user.id) {
    const profiles = await query('SELECT * FROM skin_profiles WHERE user_id = ?', [req.user.id]);
    const allergens = await query('SELECT ingredient_id FROM user_allergens WHERE user_id = ?', [
      req.user.id
    ]);
    if (profiles[0] || allergens.length > 0) {
      memberCriteria = {
        skinType: profiles[0] ? profiles[0].skin_type : 'normal',
        concerns: profiles[0] ? safeJsonParse(profiles[0].concerns_json, []) : [],
        budgetTotal: profiles[0] ? Number(profiles[0].budget_total) : 1500,
        budgetPerItem: profiles[0] ? Number(profiles[0].budget_per_item) : 600,
        avoidIngredientIds: allergens.map((a) => Number(a.ingredient_id))
      };
    }
  }

  if (memberCriteria) {
    products = products.map((p) => scoreProduct(p, memberCriteria));
  } else {
    products = products.map((p) => ({
      ...p,
      is_allergen_safe: true,
      matched_allergens: [],
      match_score: null
    }));
  }

  if (step && step !== 'all') {
    products = products.filter((p) => p.step_category === step);
  }
  if (skinType && skinType !== 'all') {
    products = products.filter((p) => p.suitable_skin_types.includes(skinType));
  }
  if (maxPrice && Number(maxPrice) > 0) {
    products = products.filter((p) => p.price <= Number(maxPrice));
  }
  if (safeOnly === 'true' && memberCriteria) {
    products = products.filter((p) => p.is_allergen_safe);
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.full_inci || '').toLowerCase().includes(q) ||
        p.ingredients.some(
          (i) => i.name_inci.toLowerCase().includes(q) || i.name_th.toLowerCase().includes(q)
        )
    );
  }

  res.json({
    products,
    personalized: Boolean(memberCriteria)
  });
});

// GET /api/products/:id — Detailed view with full INCI safety breakdown & reviews
router.get('/products/:id', optionalAuth, async (req, res) => {
  const productId = Number(req.params.id);
  const allProducts = await loadEnrichedProducts();
  let product = allProducts.find((p) => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: 'ไม่พบข้อมูลผลิตภัณฑ์สกินแคร์นี้' });
  }

  if (req.user && req.user.role === 'member' && req.user.id) {
    const profiles = await query('SELECT * FROM skin_profiles WHERE user_id = ?', [req.user.id]);
    const allergens = await query('SELECT ingredient_id FROM user_allergens WHERE user_id = ?', [
      req.user.id
    ]);
    if (profiles[0] || allergens.length > 0) {
      product = scoreProduct(product, {
        skinType: profiles[0] ? profiles[0].skin_type : 'normal',
        concerns: profiles[0] ? safeJsonParse(profiles[0].concerns_json, []) : [],
        budgetTotal: profiles[0] ? Number(profiles[0].budget_total) : 1500,
        budgetPerItem: profiles[0] ? Number(profiles[0].budget_per_item) : 600,
        avoidIngredientIds: allergens.map((a) => Number(a.ingredient_id))
      });
    }
  }

  const reviews = await query(
    `SELECT r.id, r.user_id, r.rating, r.skin_type_tag, r.comment, r.created_at,
            u.display_name, u.picture_url
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.product_id = ?
     ORDER BY r.id DESC`,
    [productId]
  );

  res.json({
    product,
    reviews
  });
});

// GET /api/ingredients — Full INCI & Allergen Dictionary
router.get('/ingredients', async (req, res) => {
  const { allergensOnly } = req.query;
  let rows = await query('SELECT * FROM ingredients ORDER BY is_common_allergen DESC, id ASC');
  rows = rows.map((r) => ({
    ...r,
    id: Number(r.id),
    is_common_allergen: Boolean(r.is_common_allergen),
    good_for_concerns: safeJsonParse(r.good_for_concerns, [])
  }));
  if (allergensOnly === 'true') {
    rows = rows.filter((r) => r.is_common_allergen);
  }
  res.json({ ingredients: rows });
});

// GET /api/site-reviews — Public website reviews, rating summary & current user's own review
router.get('/site-reviews', optionalAuth, async (req, res) => {
  const rows = await query(
    `SELECT sr.id, sr.user_id, sr.rating, sr.highlight_tag, sr.skin_type_tag, sr.comment,
            sr.created_at, sr.updated_at,
            u.display_name, u.picture_url, u.auth_provider
     FROM site_reviews sr
     JOIN users u ON sr.user_id = u.id
     ORDER BY sr.updated_at DESC, sr.id DESC`
  );

  const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  const reviews = rows.map((r) => {
    const rating = Math.min(5, Math.max(1, Number(r.rating) || 5));
    ratingBreakdown[rating] += 1;
    sum += rating;
    return {
      id: Number(r.id),
      user_id: Number(r.user_id),
      rating,
      highlight_tag: r.highlight_tag || '',
      skin_type_tag: r.skin_type_tag || '',
      comment: r.comment,
      display_name: r.display_name,
      picture_url: r.picture_url || null,
      auth_provider: r.auth_provider || 'local',
      created_at: r.created_at,
      updated_at: r.updated_at
    };
  });

  const totalCount = reviews.length;
  const averageRating = totalCount > 0 ? Number((sum / totalCount).toFixed(1)) : 0;
  const myReview =
    req.user && req.user.id
      ? reviews.find((r) => Number(r.user_id) === Number(req.user.id)) || null
      : null;

  res.json({
    summary: {
      averageRating,
      totalCount,
      ratingBreakdown
    },
    reviews,
    myReview
  });
});

module.exports = router;
