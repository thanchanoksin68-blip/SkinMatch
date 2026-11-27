const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const {
  generatePersonalizedRecommendations,
  safeJsonParse
} = require('../services/recommendationEngine');

const router = express.Router();

// POST /api/recommendations/analyze — Open to Guest (trial) & Member
router.post('/analyze', async (req, res) => {
  const {
    skinType = 'oily',
    concerns = [],
    avoidIngredientIds = [],
    budgetTotal = 1500,
    budgetPerItem = 500
  } = req.body || {};

  const result = await generatePersonalizedRecommendations({
    skinType,
    concerns: Array.isArray(concerns) ? concerns : [],
    avoidIngredientIds: Array.isArray(avoidIngredientIds) ? avoidIngredientIds.map(Number) : [],
    budgetTotal: Number(budgetTotal) || 1500,
    budgetPerItem: Number(budgetPerItem) || 500
  });

  res.json(result);
});

// GET /api/recommendations/my-match — Protected Member endpoint using saved Skin Profile
router.get('/my-match', authenticateToken, authorizeRoles('member', 'admin'), async (req, res) => {
  const profiles = await query('SELECT * FROM skin_profiles WHERE user_id = ?', [req.user.id]);
  const allergens = await query('SELECT ingredient_id FROM user_allergens WHERE user_id = ?', [
    req.user.id
  ]);

  if (profiles.length === 0) {
    return res.json({
      hasProfile: false,
      message: 'ยังไม่ได้ตั้งค่าโปรไฟล์ผิว กรุณาทำแบบประเมินสภาพผิวก่อน'
    });
  }

  const p = profiles[0];
  const result = await generatePersonalizedRecommendations({
    skinType: p.skin_type,
    concerns: safeJsonParse(p.concerns_json, []),
    avoidIngredientIds: allergens.map((a) => Number(a.ingredient_id)),
    budgetTotal: Number(p.budget_total),
    budgetPerItem: Number(p.budget_per_item)
  });

  res.json({
    hasProfile: true,
    ...result
  });
});

module.exports = router;
