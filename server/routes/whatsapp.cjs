// ========================================
// WhatsApp Status API
// ========================================

const express = require('express');
const router = express.Router();
const whatsappBot = require('../services/whatsapp.cjs');

// GET /api/whatsapp/status
router.get('/status', (req, res) => {
  res.json({
    success: true,
    ...whatsappBot.getStatus(),
  });
});

// POST /api/whatsapp/send-stock-report — Test gửi báo cáo stock thủ công
router.post('/send-stock-report', async (req, res) => {
  try {
    const status = whatsappBot.getStatus();
    if (!status.isReady) {
      return res.status(503).json({ success: false, error: 'WhatsApp chưa kết nối' });
    }
    await whatsappBot.sendDailyStockReport();
    res.json({ success: true, message: 'Đã gửi báo cáo stock!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
