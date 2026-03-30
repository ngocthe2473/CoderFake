// ========================================
// Campaign API Routes (Facebook Marketing)
// ========================================

const express = require('express');
const router = express.Router();
const fbMarketing = require('../services/facebook-marketing.cjs');

// GET /api/campaigns — All campaigns + insights
router.get('/', async (req, res) => {
  try {
    const datePreset = req.query.date_preset || 'last_7d';
    const data = await fbMarketing.getAllCampaignData(datePreset);
    res.json({ success: true, ...data });
  } catch (err) {
    console.error('❌ Campaign API error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/campaigns/accounts — Ad account list
router.get('/accounts', async (req, res) => {
  try {
    const accounts = await fbMarketing.getAdAccounts();
    res.json({ success: true, accounts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/campaigns/status — API status
router.get('/status', (req, res) => {
  res.json({ success: true, ...fbMarketing.getStatus() });
});

// POST /api/campaigns/refresh — Force refresh cache
router.post('/refresh', async (req, res) => {
  try {
    fbMarketing.clearCache();
    const datePreset = req.query.date_preset || 'last_7d';
    const data = await fbMarketing.getAllCampaignData(datePreset, true);
    res.json({ success: true, message: 'Cache refreshed', ...data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
