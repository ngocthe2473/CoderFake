// ========================================
// Restock Alert Configuration
// ========================================

// Team members with WhatsApp numbers and niche assignments
// WhatsApp format: 84XXXXXXXXX@c.us (Vietnam +84, drop leading 0)
const TEAM_MEMBERS = [
  {
    name: 'Chu Thúy',
    phone: '84974031550@c.us',
    niches: ['cosmetics'], // Mỹ phẩm
  },
  {
    name: 'Ngọc Thế',
    phone: '84868989927@c.us',
    niches: ['cosmetics'], // Mỹ phẩm
  },
  {
    name: 'Thúy Mai',
    phone: '84326858621@c.us',
    niches: ['jewelry', 'fashion'], // Trang sức + Thời trang
  },
  {
    name: 'Nhung',
    phone: '84865590656@c.us',
    niches: ['jewelry'], // Trang sức
  },
];

// Lead times in days per market × niche
// Format: LEAD_TIMES[market][nicheGroup] = days
const LEAD_TIMES = {
  saudi: {
    cosmetics_fashion: 15,  // TQ → Saudi trực tiếp
    jewelry: 25,            // SX 10 ngày + Ship TQ → Saudi 15 ngày
  },
  uae: {
    cosmetics_fashion: 10,  // TQ → UAE trực tiếp
    jewelry: 17,            // SX 10 ngày + Ship TQ → UAE 7 ngày
  },
  kuwait: {
    cosmetics_fashion: 17,  // TQ → UAE 10 ngày + UAE → Kuwait 7 ngày
    jewelry: 24,            // SX 10 ngày + TQ → UAE 7 ngày + UAE → Kuwait 7 ngày
  },
  oman: {
    cosmetics_fashion: 17,  // Tương tự Kuwait
    jewelry: 24,            // Tương tự Kuwait
  },
};

// Alert settings
const ALERT_SETTINGS = {
  stockThreshold: 100,       // Cảnh báo khi tồn < 100
  salesLookbackDays: 7,      // Tính TB đơn/ngày dựa trên 7 ngày gần nhất
  alertHours: [8, 17],       // Gửi cảnh báo lúc 8h sáng và 17h chiều
  timezone: 'Asia/Ho_Chi_Minh',
};

// Get lead time for a market + niche combination
function getLeadTime(shopName, nicheId) {
  const lower = (shopName || '').toLowerCase();
  let market = null;
  if (lower.includes('saudi')) market = 'saudi';
  else if (lower.includes('uae') || lower.includes('thống nhất')) market = 'uae';
  else if (lower.includes('kuwait') || lower.includes('cô oét')) market = 'kuwait';
  else if (lower.includes('oman')) market = 'oman';

  if (!market || !LEAD_TIMES[market]) return 15; // Default fallback

  const nicheGroup = (nicheId === 'jewelry') ? 'jewelry' : 'cosmetics_fashion';
  return LEAD_TIMES[market][nicheGroup] || 15;
}

module.exports = {
  TEAM_MEMBERS,
  LEAD_TIMES,
  ALERT_SETTINGS,
  getLeadTime,
};
