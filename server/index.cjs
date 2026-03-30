// ========================================
// Marketing Automation Platform – Backend Server
// ========================================

require('dotenv').config();

// Prevent unhandled promise rejections (e.g. puppeteer/whatsapp) from crashing the server
process.on('unhandledRejection', (reason, promise) => {
  console.warn('⚠️ Unhandled rejection (server still running):', reason?.message || reason);
});

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const posRoutes = require('./routes/pos.cjs');
const alertRoutes = require('./routes/alerts.cjs');
let whatsappRoutes;
try { whatsappRoutes = require('./routes/whatsapp.cjs'); } catch(e) { console.warn('⚠️ WhatsApp routes skipped:', e.message); }
const spyAdsRoutes = require('./routes/spy-ads.cjs');
let campaignRoutes;
try { campaignRoutes = require('./routes/campaigns.cjs'); } catch(e) { console.warn('⚠️ Campaign routes skipped:', e.message); }
app.use('/api/pos', posRoutes);
app.use('/api/alerts', alertRoutes);
if (whatsappRoutes) app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/spy-ads', spyAdsRoutes);
if (campaignRoutes) app.use('/api/campaigns', campaignRoutes);

// Health check
let whatsappBot;
try { whatsappBot = require('./services/whatsapp.cjs'); } catch(e) { whatsappBot = { getStatus: () => 'unavailable' }; }
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      pancakePOS: !!(process.env.PANCAKE_POS_API_KEYS || process.env.PANCAKE_POS_API_KEY),
      whatsapp: whatsappBot.getStatus(),
    },
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 MKT API Server running on http://localhost:${PORT}`);
  const keys = (process.env.PANCAKE_POS_API_KEYS || process.env.PANCAKE_POS_API_KEY || '').split(',').filter(Boolean);
  console.log(`📊 Pancake POS: ${keys.length > 0 ? keys.length + ' API key(s) configured' : 'Not configured'}`);
  const adAccounts = (process.env.FB_AD_ACCOUNT_IDS || '').split(',').filter(Boolean);
  console.log(`📈 FB Marketing: ${adAccounts.length > 0 ? adAccounts.length + ' ad account(s)' : 'Not configured'}`);

  // Start WhatsApp Bot (non-blocking, won't crash server)
  try {
    if (whatsappBot && whatsappBot.initWhatsApp) {
      console.log('📱 Đang khởi tạo WhatsApp Bot...');
      whatsappBot.initWhatsApp().catch(err => console.warn('⚠️ WhatsApp init failed:', err.message));
    }
  } catch (err) {
    console.warn('⚠️ WhatsApp init skipped:', err.message);
  }
});
