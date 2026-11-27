const { query } = require('../config/db');

function safeJsonParse(str, fallback = []) {
  if (!str) return fallback;
  if (Array.isArray(str)) return str;
  try {
    return JSON.parse(str);
  } catch (_e) {
    return fallback;
  }
}

/**
 * Loads all products enriched with their full INCI ingredients and review ratings.
 */
async function loadEnrichedProducts() {
  const products = await query('SELECT * FROM products ORDER BY id ASC');
  const mappings = await query(
    `SELECT pi.product_id, pi.is_key_active,
            i.id as ingredient_id, i.name_inci, i.name_th, i.category,
            i.is_common_allergen, i.irritation_level, i.benefits_desc, i.good_for_concerns
     FROM product_ingredients pi
     JOIN ingredients i ON pi.ingredient_id = i.id`
  );
  const reviewStats = await query(
    `SELECT product_id, COUNT(*) as review_count, AVG(rating) as avg_rating
     FROM reviews
     GROUP BY product_id`
  );

  const ingByProduct = new Map();
  for (const row of mappings) {
    if (!ingByProduct.has(row.product_id)) ingByProduct.set(row.product_id, []);
    ingByProduct.get(row.product_id).push({
      id: Number(row.ingredient_id),
      name_inci: row.name_inci,
      name_th: row.name_th,
      category: row.category,
      is_common_allergen: Boolean(row.is_common_allergen),
      irritation_level: row.irritation_level,
      benefits_desc: row.benefits_desc,
      is_key_active: Boolean(row.is_key_active),
      good_for_concerns: safeJsonParse(row.good_for_concerns, [])
    });
  }

  const statsByProduct = new Map();
  for (const st of reviewStats) {
    statsByProduct.set(Number(st.product_id), {
      review_count: Number(st.review_count),
      avg_rating: Number(Number(st.avg_rating).toFixed(1))
    });
  }

  return products.map((p) => {
    const stat = statsByProduct.get(Number(p.id)) || { review_count: 0, avg_rating: 4.8 };
    return {
      ...p,
      id: Number(p.id),
      price: Number(p.price),
      volume_ml: Number(p.volume_ml),
      suitable_skin_types: safeJsonParse(p.suitable_skin_types, []),
      target_concerns: safeJsonParse(p.target_concerns, []),
      ingredients: ingByProduct.get(Number(p.id)) || [],
      review_count: stat.review_count,
      avg_rating: stat.avg_rating
    };
  });
}

/**
 * Evaluates a single product against user skin profile, allergens, and budget.
 */
function scoreProduct(product, criteria) {
  const {
    skinType = 'normal',
    concerns = [],
    avoidIngredientIds = [],
    budgetTotal = 1500,
    budgetPerItem = 600
  } = criteria;

  const avoidSet = new Set((avoidIngredientIds || []).map(Number));
  const matchedAllergens = product.ingredients.filter((ing) => avoidSet.has(Number(ing.id)));
  const isSafe = matchedAllergens.length === 0;

  // 1. Skin Type Score (max 40)
  let skinScore = 15;
  if (product.suitable_skin_types.includes(skinType)) {
    skinScore = 40;
  } else if (product.suitable_skin_types.length >= 4) {
    skinScore = 32;
  }

  // Bonus / protection for sensitive skin
  if (skinType === 'sensitive') {
    const hasHighIrritant = product.ingredients.some((i) => i.irritation_level === 'high');
    if (hasHighIrritant) skinScore = Math.max(8, skinScore - 16);
  }

  // 2. Skin Concerns & Active Ingredients Match (max 42)
  let concernScore = 18;
  const matchedConcerns = [];
  const matchedActives = [];

  if (concerns.length > 0) {
    for (const c of concerns) {
      if (product.target_concerns.includes(c)) {
        matchedConcerns.push(c);
      }
    }
    for (const ing of product.ingredients) {
      const overlaps = (ing.good_for_concerns || []).filter((c) => concerns.includes(c));
      if (overlaps.length > 0) {
        matchedActives.push(ing.name_th || ing.name_inci);
      }
    }
    const ratio = matchedConcerns.length / concerns.length;
    concernScore = Math.round(14 + ratio * 22 + Math.min(6, matchedActives.length * 3));
  } else {
    concernScore = 32;
  }

  // 3. Budget Fit Score (max 17)
  const targetItemCap = Math.max(250, Number(budgetPerItem) || Math.round(Number(budgetTotal) / 3.2));
  let budgetScore = 17;
  if (product.price <= targetItemCap) {
    budgetScore = 17;
  } else {
    const overRatio = (product.price - targetItemCap) / targetItemCap;
    budgetScore = Math.max(3, Math.round(17 - overRatio * 20));
  }

  const rawScore = Math.min(99, Math.max(35, skinScore + concernScore + budgetScore));

  return {
    ...product,
    is_allergen_safe: isSafe,
    matched_allergens: matchedAllergens.map((a) => ({
      id: a.id,
      name_inci: a.name_inci,
      name_th: a.name_th
    })),
    match_score: isSafe ? rawScore : Math.max(15, rawScore - 45),
    matched_concerns: matchedConcerns,
    matched_actives: [...new Set(matchedActives)],
    within_item_budget: product.price <= targetItemCap
  };
}

/**
 * Finds the best 4-step Routine (Cleanser + Serum + Moisturizer + Sunscreen)
 * strictly free of user's allergens and within total budget!
 */
function buildOptimalRoutine(safeScoredProducts, budgetTotal = 1500) {
  const steps = ['cleanser', 'serum', 'moisturizer', 'sunscreen'];
  const byStep = {};
  for (const step of steps) {
    byStep[step] = safeScoredProducts
      .filter((p) => p.step_category === step)
      .sort((a, b) => b.match_score - a.match_score || a.price - b.price)
      .slice(0, 6);
  }

  const stepLabels = {
    cleanser: 'ขั้นตอนที่ 1: ทำความสะอาดผิว (เช้า–เย็น)',
    serum: 'ขั้นตอนที่ 2: เซรั่มบำรุงเฉพาะจุด',
    moisturizer: 'ขั้นตอนที่ 3: มอยส์เจอไรเซอร์เสริมชั้นผิว (เช้า–เย็น)',
    sunscreen: 'ขั้นตอนที่ 4: ครีมกันแดดปกป้องผิว (เฉพาะเช้า)'
  };

  // Ensure every step has at least an empty check
  if (steps.some((s) => byStep[s].length === 0)) {
    const partial = steps
      .map((s) =>
        byStep[s][0] ? { step: s, step_label: stepLabels[s], product: byStep[s][0] } : null
      )
      .filter(Boolean);
    const totalPrice = partial.reduce((sum, x) => sum + x.product.price, 0);
    return {
      items: partial,
      total_price: totalPrice,
      budget_limit: Number(budgetTotal),
      within_budget: totalPrice <= Number(budgetTotal),
      saved_amount: Number(budgetTotal) - totalPrice,
      avg_match_score: partial.length
        ? Math.round(partial.reduce((s, x) => s + x.product.match_score, 0) / partial.length)
        : 0
    };
  }

  let bestWithinBudget = null;
  let cheapestValidCombo = null;

  for (const c of byStep.cleanser) {
    for (const s of byStep.serum) {
      for (const m of byStep.moisturizer) {
        for (const u of byStep.sunscreen) {
          const totalPrice = c.price + s.price + m.price + u.price;
          const totalScore = c.match_score + s.match_score + m.match_score + u.match_score;
          const combo = [
            { step: 'cleanser', step_label: 'ขั้นตอนที่ 1: ทำความสะอาดผิว (เช้า–เย็น)', product: c },
            { step: 'serum', step_label: 'ขั้นตอนที่ 2: เซรั่มบำรุงเฉพาะจุด', product: s },
            { step: 'moisturizer', step_label: 'ขั้นตอนที่ 3: มอยส์เจอไรเซอร์เสริมชั้นผิว (เช้า–เย็น)', product: m },
            { step: 'sunscreen', step_label: 'ขั้นตอนที่ 4: ครีมกันแดดปกป้องผิว (เฉพาะเช้า)', product: u }
          ];

          if (!cheapestValidCombo || totalPrice < cheapestValidCombo.totalPrice) {
            cheapestValidCombo = { combo, totalPrice, totalScore };
          }

          if (totalPrice <= Number(budgetTotal)) {
            if (
              !bestWithinBudget ||
              totalScore > bestWithinBudget.totalScore ||
              (totalScore === bestWithinBudget.totalScore && totalPrice < bestWithinBudget.totalPrice)
            ) {
              bestWithinBudget = { combo, totalPrice, totalScore };
            }
          }
        }
      }
    }
  }

  const chosen = bestWithinBudget || cheapestValidCombo;
  return {
    items: chosen.combo,
    total_price: chosen.totalPrice,
    budget_limit: Number(budgetTotal),
    within_budget: chosen.totalPrice <= Number(budgetTotal),
    saved_amount: Number(budgetTotal) - chosen.totalPrice,
    avg_match_score: Math.round(chosen.totalScore / 4)
  };
}

async function generatePersonalizedRecommendations(criteria) {
  const allProducts = await loadEnrichedProducts();
  const scored = allProducts.map((p) => scoreProduct(p, criteria));

  const safeProducts = scored
    .filter((p) => p.is_allergen_safe)
    .sort((a, b) => b.match_score - a.match_score || a.price - b.price);

  const filteredOutAllergenProducts = scored
    .filter((p) => !p.is_allergen_safe)
    .sort((a, b) => b.matched_allergens.length - a.matched_allergens.length);

  const routine = buildOptimalRoutine(safeProducts, criteria.budgetTotal || 1500);

  return {
    criteria,
    summary: {
      total_catalog: allProducts.length,
      safe_count: safeProducts.length,
      filtered_allergen_count: filteredOutAllergenProducts.length
    },
    routine,
    recommendations: safeProducts,
    filtered_out: filteredOutAllergenProducts
  };
}

module.exports = {
  loadEnrichedProducts,
  scoreProduct,
  generatePersonalizedRecommendations,
  safeJsonParse
};
