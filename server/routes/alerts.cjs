// ========================================
// Stock Alert Routes – Multi-Shop Support
// ========================================

const express = require('express');
const router = express.Router();
const pancakePOS = require('../services/pancake-pos.cjs');

// Niche classification by product name keywords
const NICHE_RULES = [
  {
    id: 'jewelry',
    name: 'Trang sức',
    icon: '💎',
    keywords: ['necklace', 'bracelet', 'set', 'ring', 'feng shui', 'seiko', 'tiffan'],
  },
  {
    id: 'fashion',
    name: 'Thời trang',
    icon: '👗',
    keywords: ['hour glass', 'bra', 'pant', 'unislimfit'],
  },
];

// SKU-based overrides (for products that can't be classified by name)
const SKU_OVERRIDES = {
  '069': { id: 'jewelry', name: 'Trang sức', icon: '💎' },
};

function classifyNiche(productName, sku) {
  // Check SKU override first
  if (sku && SKU_OVERRIDES[sku]) return SKU_OVERRIDES[sku];
  const lower = (productName || '').toLowerCase();
  for (const niche of NICHE_RULES) {
    if (niche.keywords.some(kw => lower.includes(kw))) {
      return { id: niche.id, name: niche.name, icon: niche.icon };
    }
  }
  return { id: 'cosmetics', name: 'Mỹ phẩm', icon: '💄' };
}

// Build stock alert response from product list
function buildAlertResponse(allProducts, threshold) {
  const classified = allProducts.map(p => ({
    ...p,
    niche: classifyNiche(p.name, p.sku),
  }));

  const lowStock = classified.filter(p => p.totalRemaining < threshold);
  const outOfStock = classified.filter(p => p.totalRemaining <= 0);

  const byNiche = {};
  for (const p of classified) {
    if (!byNiche[p.niche.id]) {
      byNiche[p.niche.id] = {
        ...p.niche,
        products: [],
        totalProducts: 0,
        lowStockCount: 0,
        outOfStockCount: 0,
        totalRemaining: 0,
      };
    }
    const n = byNiche[p.niche.id];
    n.products.push(p);
    n.totalProducts++;
    // Use Math.max(0, ...) so oversold products (negative stock) count as 0 in totals
    // This matches Pancake's "Có thể bán" calculation
    n.totalRemaining += Math.max(0, p.totalRemaining);
    if (p.totalRemaining < threshold) n.lowStockCount++;
    if (p.totalRemaining <= 0) n.outOfStockCount++;
  }

  return {
    threshold,
    summary: {
      totalProducts: allProducts.length,
      lowStockCount: lowStock.length,
      outOfStockCount: outOfStock.length,
      // Positive-only stock total (matches Pancake's "Có thể bán")
      totalRemaining: allProducts.reduce((s, p) => s + Math.max(0, p.totalRemaining), 0),
    },
    niches: Object.values(byNiche),
  };
}

// GET /api/alerts/low-stock-all?threshold=100
// Aggregates stock from ALL shops
router.get('/low-stock-all', async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 100;
    const shops = await pancakePOS.getShops();

    // Fetch products from all shops in parallel
    const allProducts = [];
    const results = await Promise.allSettled(
      shops.map(shop => pancakePOS.getAllProducts(shop.id))
    );
    results.forEach((result, i) => {
      if (result.status === 'fulfilled') {
        // Tag each product with its shop info
        result.value.forEach(p => {
          p.shopId = shops[i].id;
          p.shopName = shops[i].name;
          allProducts.push(p);
        });
      }
    });

    const response = buildAlertResponse(allProducts, threshold);
    res.json({ success: true, ...response });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/alerts/low-stock/:shopId?threshold=100
router.get('/low-stock/:shopId', async (req, res) => {
  try {
    const { shopId } = req.params;
    const threshold = parseInt(req.query.threshold) || 100;
    const allProducts = await pancakePOS.getAllProducts(shopId);

    const response = buildAlertResponse(allProducts, threshold);
    res.json({ success: true, ...response });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/alerts/warehouses/:shopId
router.get('/warehouses/:shopId', async (req, res) => {
  try {
    const { shopId } = req.params;
    const warehouses = await pancakePOS.getWarehouses(shopId);
    res.json({ success: true, data: warehouses });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
