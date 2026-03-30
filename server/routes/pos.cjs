// ========================================
// POS Routes – Pancake POS Integration
// ========================================

const express = require('express');
const router = express.Router();
const pancakePOS = require('../services/pancake-pos.cjs');

// GET /api/pos/shops
router.get('/shops', async (req, res) => {
  try {
    const shops = await pancakePOS.getShops();
    res.json({ success: true, data: shops });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/pos/shops/:shopId/orders
router.get('/shops/:shopId/orders', async (req, res) => {
  try {
    const { shopId } = req.params;
    const { page, pageSize, status, fromDate, toDate, marketerId, pageId } = req.query;
    const params = {
      page: parseInt(page) || 1,
      pageSize: parseInt(pageSize) || 20,
      status,
      fromDate,
      toDate,
      marketerId,
      pageId,
    };

    // Use getAllOrders (multi-page fetch + accurate filtering) only when needed
    // Otherwise use fast getOrders (single API call)
    const needsFullFetch = marketerId || pageId;
    const result = needsFullFetch
      ? await pancakePOS.getAllOrders(shopId, params)
      : await pancakePOS.getOrders(shopId, params);

    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/pos/shops/:shopId/staff — marketer stats with pages & today's orders
router.get('/shops/:shopId/staff', async (req, res) => {
  try {
    const { shopId } = req.params;
    const stats = await pancakePOS.getMarketerStats(shopId);
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/pos/shops/:shopId/pages
router.get('/shops/:shopId/pages', async (req, res) => {
  try {
    const { shopId } = req.params;
    const pages = await pancakePOS.getPages(shopId);
    res.json({ success: true, data: pages });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/pos/shops/:shopId/orders/:orderId
router.get('/shops/:shopId/orders/:orderId', async (req, res) => {
  try {
    const { shopId, orderId } = req.params;
    const order = await pancakePOS.getOrderDetail(shopId, orderId);
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/pos/shops/:shopId/products
router.get('/shops/:shopId/products', async (req, res) => {
  try {
    const { shopId } = req.params;
    const { page, pageSize } = req.query;
    const result = await pancakePOS.getProducts(shopId, {
      page: parseInt(page) || 1,
      pageSize: parseInt(pageSize) || 20,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/pos/shops/:shopId/analytics
router.get('/shops/:shopId/analytics', async (req, res) => {
  try {
    const { shopId } = req.params;
    const { fromDate, toDate } = req.query;
    const result = await pancakePOS.getSalesAnalytics(shopId, { fromDate, toDate });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/pos/shops/:shopId/customers
router.get('/shops/:shopId/customers', async (req, res) => {
  try {
    const { shopId } = req.params;
    const { page, pageSize } = req.query;
    const result = await pancakePOS.getCustomers(shopId, {
      page: parseInt(page) || 1,
      pageSize: parseInt(pageSize) || 20,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
