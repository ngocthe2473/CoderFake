// ========================================
// WhatsApp Bot – QR Code Login (whatsapp-web.js)
// + Restock Alert System
// ========================================

const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const pancakePOS = require('./pancake-pos.cjs');
const { TEAM_MEMBERS, ALERT_SETTINGS, getLeadTime } = require('../config/restock-config.cjs');

let client = null;
let isReady = false;
let qrString = null;
const botSentIds = new Set(); // track bot replies to avoid loops

// Shop helpers
const shopFlags = { saudi: '🇸🇦', uae: '🇦🇪', oman: '🇴🇲', kuwait: '🇰🇼', qatar: '🇶🇦', bahrain: '🇧🇭' };
function getFlag(name) {
  const lower = (name || '').toLowerCase();
  for (const [key, flag] of Object.entries(shopFlags)) {
    if (lower.includes(key)) return flag;
  }
  return '🏪';
}
function getShortName(name) {
  const lower = (name || '').toLowerCase();
  if (lower.includes('saudi')) return 'Saudi';
  if (lower.includes('uae') || lower.includes('thống nhất')) return 'UAE';
  if (lower.includes('oman')) return 'Oman';
  if (lower.includes('kuwait')) return 'Kuwait';
  return name;
}
function fmtNum(n) { return (n || 0).toLocaleString('en-US'); }

// ── Niche Classification (shared with alerts.cjs) ──
const NICHE_RULES = [
  { id: 'jewelry', keywords: ['necklace', 'bracelet', 'set', 'ring', 'feng shui', 'seiko', 'tiffan'] },
  { id: 'fashion', keywords: ['hour glass', 'bra', 'pant', 'unislimfit'] },
];
const SKU_OVERRIDES = { '069': 'jewelry' };

function classifyNicheId(productName, sku) {
  if (sku && SKU_OVERRIDES[sku]) return SKU_OVERRIDES[sku];
  const lower = (productName || '').toLowerCase();
  for (const niche of NICHE_RULES) {
    if (niche.keywords.some(kw => lower.includes(kw))) return niche.id;
  }
  return 'cosmetics';
}

const NICHE_NAMES = { jewelry: 'Trang sức', fashion: 'Thời trang', cosmetics: 'Mỹ phẩm' };
const NICHE_ICONS = { jewelry: '💎', fashion: '👗', cosmetics: '💄' };

// ── Initialize WhatsApp Client ──
function initWhatsApp() {
  client = new Client({
    authStrategy: new LocalAuth({ dataPath: '.wwebjs_auth' }),
    puppeteer: {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    },
  });

  client.on('qr', (qr) => {
    qrString = qr;
    console.log('\n📱 ═══════════════════════════════════');
    console.log('📱 QUÉT MÃ QR ĐỂ KẾT NỐI WHATSAPP:');
    console.log('📱 ═══════════════════════════════════\n');
    qrcode.generate(qr, { small: true });
    console.log('\n📱 Mở WhatsApp → Thiết bị liên kết → Quét mã trên\n');
  });

  client.on('ready', () => {
    isReady = true;
    qrString = null;
    console.log('✅ WhatsApp Bot đã kết nối thành công!');
    console.log('📱 Gõ "help" trong bất kỳ chat nào để xem lệnh.\n');
    // Start scheduled alerts
    startScheduledAlerts();
  });

  client.on('authenticated', () => {
    console.log('🔐 WhatsApp đã xác thực');
  });

  client.on('auth_failure', (msg) => {
    console.error('❌ WhatsApp xác thực thất bại:', msg);
    isReady = false;
  });

  client.on('disconnected', (reason) => {
    console.log('📱 WhatsApp đã ngắt kết nối:', reason);
    isReady = false;
  });

  // Handle messages from myself only (self-sent commands)
  let lastBotReply = 0;
  const COOLDOWN = 5000; // 5 seconds cooldown between bot replies

  client.on('message_create', async (msg) => {
    // Only respond to MY OWN typed messages
    if (!msg.fromMe) return;
    if (msg.type !== 'chat') return;

    // Cooldown: ignore if bot replied recently (prevents loops)
    if (Date.now() - lastBotReply < COOLDOWN) return;

    const text = (msg.body || '').trim().toLowerCase();
    if (!text) return;

    // ONLY respond to recognized commands — ignore everything else silently
    const reply = await handleCommand(text);
    if (!reply) return;

    // Mark timestamp BEFORE sending to block any re-triggers
    lastBotReply = Date.now();

    try {
      // Use sendMessage (not msg.reply) to avoid quoted-reply re-triggers
      await client.sendMessage(msg.from, reply);
      console.log(`✅ Bot trả lời lệnh: "${text}"`);
    } catch (err) {
      console.error(`❌ Lỗi gửi tin nhắn:`, err);
    }
  });

  client.initialize();
  console.log('📱 Đang khởi tạo WhatsApp Bot...');
}

// ── Command Handler ──
async function handleCommand(text) {
  const normalized = text
    .replace(/tồn kho/gi, 'stock')
    .replace(/^kho$/i, 'stock')
    .replace(/^kho /i, 'stock ')
    .replace(/hết hàng/gi, 'out')
    .replace(/het hang/gi, 'out')
    .replace(/sắp hết/gi, 'low')
    .replace(/sap het/gi, 'low')
    .replace(/thấp/gi, 'low')
    .replace(/trợ giúp/gi, 'help')
    .replace(/hướng dẫn/gi, 'help')
    .replace(/nhập hàng/gi, 'restock')
    .replace(/nhap hang/gi, 'restock')
    .replace(/báo nhập/gi, 'restock')
    .replace(/bao nhap/gi, 'restock')
    .trim();

  try {
    if (normalized === 'help' || normalized === 'menu' || normalized === '/start') {
      return getHelpMessage();
    }
    if (normalized.startsWith('stock')) {
      return await getStockReport(normalized.replace('stock', '').trim());
    }
    if (normalized.startsWith('out')) {
      return await getOutOfStockReport(normalized.replace('out', '').trim());
    }
    if (normalized.startsWith('low')) {
      return await getLowStockReport(normalized.replace('low', '').trim());
    }
    if (normalized.startsWith('restock')) {
      return await getRestockAlertManual();
    }
    // Not a recognized command — don't reply
    return null;
  } catch (err) {
    console.error('Bot command error:', err);
    return `⚠️ Lỗi: ${err.message}\nVui lòng thử lại sau.`;
  }
}

// ══════════════════════════════════════
// RESTOCK ALERT SYSTEM
// ══════════════════════════════════════

// Calculate daily average sales per product across shops (last N days)
async function calculateDailySales() {
  const shops = await pancakePOS.getShops();
  const days = ALERT_SETTINGS.salesLookbackDays;
  const now = new Date();
  const fromDate = new Date(now);
  fromDate.setDate(fromDate.getDate() - days);
  const fromStr = fromDate.toISOString().split('T')[0];
  const toStr = now.toISOString().split('T')[0];

  // productKey → { totalQty, shopBreakdown }
  const salesMap = {};

  for (const shop of shops) {
    try {
      // Fetch all orders in date range
      let allOrders = [];
      let page = 1;
      let totalPages = 1;
      const apiKey = undefined; // getAllOrders handles this internally

      do {
        const result = await pancakePOS.getAllOrders(shop.id, {
          page,
          pageSize: 100,
          fromDate: fromStr,
          toDate: toStr,
        });
        allOrders.push(...result.orders);
        totalPages = result.pagination.totalPages;
        page++;
      } while (page <= totalPages && page <= 10);

      // Count items sold per product
      for (const order of allOrders) {
        // Only count confirmed/shipped/delivered orders (status 3-6, 16, 20)
        const validStatuses = [3, 4, 5, 6, 16, 20];
        if (!validStatuses.includes(Number(order.status))) continue;

        for (const item of (order.items || [])) {
          const productName = item.name || '';
          if (!productName) continue;

          const key = `${shop.id}::${productName}`;
          if (!salesMap[key]) {
            salesMap[key] = {
              productName,
              shopId: shop.id,
              shopName: shop.name,
              totalQty: 0,
            };
          }
          salesMap[key].totalQty += item.quantity || 1;
        }
      }
    } catch (err) {
      console.error(`❌ Failed to fetch orders for ${shop.name}:`, err.message);
    }
  }

  // Convert to daily average
  const result = {};
  for (const [key, data] of Object.entries(salesMap)) {
    result[key] = {
      ...data,
      dailyAvg: Math.round((data.totalQty / days) * 10) / 10,
    };
  }
  return result;
}

// Match a product to its sales data (fuzzy match by name)
function findProductSales(salesMap, shopId, productName) {
  // Try exact match first
  const exactKey = `${shopId}::${productName}`;
  if (salesMap[exactKey]) return salesMap[exactKey];

  // Fuzzy: check if product name is contained in any sales entry
  const lower = productName.toLowerCase();
  for (const [key, data] of Object.entries(salesMap)) {
    if (!key.startsWith(`${shopId}::`)) continue;
    if (data.productName.toLowerCase().includes(lower) || lower.includes(data.productName.toLowerCase())) {
      return data;
    }
  }
  return null;
}

// Generate restock alert for a specific team member
async function generateMemberAlert(member) {
  const shops = await pancakePOS.getShops();
  const salesMap = await calculateDailySales();
  const threshold = ALERT_SETTINGS.stockThreshold;

  let alertProducts = [];

  for (const shop of shops) {
    try {
      const products = await pancakePOS.getAllProducts(shop.id);

      for (const product of products) {
        const nicheId = classifyNicheId(product.name, product.sku);

        // Only include products matching this member's niches
        if (!member.niches.includes(nicheId)) continue;

        // Only products below threshold
        if (product.totalRemaining >= threshold) continue;

        const sales = findProductSales(salesMap, shop.id, product.name);
        const dailyAvg = sales ? sales.dailyAvg : 0;
        const daysLeft = dailyAvg > 0
          ? Math.round(Math.max(0, product.totalRemaining) / dailyAvg)
          : (product.totalRemaining <= 0 ? 0 : 999);
        const leadTime = getLeadTime(shop.name, nicheId);
        const isOverdue = daysLeft <= leadTime;
        const daysUntilOrder = daysLeft - leadTime;

        alertProducts.push({
          product,
          shop,
          nicheId,
          dailyAvg,
          daysLeft,
          leadTime,
          isOverdue,
          daysUntilOrder,
        });
      }
    } catch (err) {
      console.error(`❌ Failed to fetch products for ${shop.name}:`, err.message);
    }
  }

  if (alertProducts.length === 0) return null;

  // Sort: overdue first, then by days left
  alertProducts.sort((a, b) => {
    if (a.isOverdue && !b.isOverdue) return -1;
    if (!a.isOverdue && b.isOverdue) return 1;
    return a.daysLeft - b.daysLeft;
  });

  // Group by shop → niche
  const grouped = {};
  for (const ap of alertProducts) {
    const shopKey = getShortName(ap.shop.name);
    if (!grouped[shopKey]) grouped[shopKey] = { flag: getFlag(ap.shop.name), niches: {} };
    if (!grouped[shopKey].niches[ap.nicheId]) grouped[shopKey].niches[ap.nicheId] = [];
    grouped[shopKey].niches[ap.nicheId].push(ap);
  }

  // Build message
  const overdueCount = alertProducts.filter(ap => ap.isOverdue).length;
  let msg = `🚨 *CẢNH BÁO NHẬP HÀNG*\n`;
  msg += `👤 MKT - ${member.name}\n`;
  msg += `📅 ${new Date().toLocaleDateString('vi-VN')}\n\n`;

  for (const [shopName, shopData] of Object.entries(grouped)) {
    for (const [nicheId, items] of Object.entries(shopData.niches)) {
      msg += `━━━━━━━━━━━━━━━━━━━━\n`;
      msg += `${shopData.flag} *Kho [${NICHE_NAMES[nicheId]}] - ${shopName}*\n`;
      msg += `🚢 Lead time: ${items[0].leadTime} ngày\n\n`;

      items.slice(0, 15).forEach((ap, i) => {
        const icon = ap.product.totalRemaining <= 0 ? '🔴'
          : ap.isOverdue ? '🟠'
          : '🟡';
        const sku = ap.product.sku || '-';
        msg += `${i + 1}. ${icon} *${sku}* - ${ap.product.name.substring(0, 30)}\n`;
        msg += `   📦 Tồn: *${fmtNum(ap.product.totalRemaining)}*`;
        if (ap.dailyAvg > 0) {
          msg += ` | 📊 TB: ${ap.dailyAvg} đơn/ngày`;
          msg += ` | ⏰ ~${ap.daysLeft} ngày\n`;
        } else {
          msg += ` | 📊 Chưa có dữ liệu bán\n`;
        }

        if (ap.isOverdue) {
          msg += `   ⚠️ *ĐÃ QUÁ HẠN ĐẶT HÀNG!*\n`;
        } else if (ap.daysUntilOrder <= 7) {
          msg += `   📌 Cần đặt trong *${ap.daysUntilOrder} ngày*\n`;
        }
        msg += `\n`;
      });

      if (items.length > 15) {
        msg += `   _... và ${items.length - 15} SP khác_\n\n`;
      }
    }
  }

  msg += `━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📊 *Tổng kết:* ${alertProducts.length} SP cần nhập`;
  if (overdueCount > 0) msg += ` | ⚠️ *${overdueCount} SP quá hạn*`;

  return msg;
}

// Send scheduled alerts to all team members
async function sendRestockAlerts() {
  if (!isReady || !client) {
    console.log('⚠️ WhatsApp chưa sẵn sàng, bỏ qua cảnh báo nhập hàng');
    return;
  }

  console.log('\n📢 ═══ Đang gửi cảnh báo nhập hàng... ═══');
  const startTime = Date.now();

  for (const member of TEAM_MEMBERS) {
    try {
      const alert = await generateMemberAlert(member);
      if (!alert) {
        console.log(`✅ ${member.name}: Không có SP cần nhập`);
        continue;
      }

      await client.sendMessage(member.phone, alert);
      console.log(`📩 Đã gửi cảnh báo cho ${member.name} (${member.phone})`);

      // Small delay between messages to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (err) {
      console.error(`❌ Lỗi gửi cảnh báo cho ${member.name}:`, err.message);
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`📢 ═══ Hoàn thành gửi cảnh báo (${elapsed}s) ═══\n`);
}

// Manual restock command (sends summary to self)
async function getRestockAlertManual() {
  const shops = await pancakePOS.getShops();
  const salesMap = await calculateDailySales();
  const threshold = ALERT_SETTINGS.stockThreshold;

  let allAlerts = [];

  for (const shop of shops) {
    const products = await pancakePOS.getAllProducts(shop.id);
    for (const product of products) {
      if (product.totalRemaining >= threshold) continue;

      const nicheId = classifyNicheId(product.name, product.sku);
      const sales = findProductSales(salesMap, shop.id, product.name);
      const dailyAvg = sales ? sales.dailyAvg : 0;
      const daysLeft = dailyAvg > 0
        ? Math.round(Math.max(0, product.totalRemaining) / dailyAvg)
        : (product.totalRemaining <= 0 ? 0 : 999);
      const leadTime = getLeadTime(shop.name, nicheId);
      const isOverdue = daysLeft <= leadTime;

      allAlerts.push({
        sku: product.sku || '-',
        name: product.name.substring(0, 25),
        shop: getShortName(shop.name),
        flag: getFlag(shop.name),
        niche: NICHE_NAMES[nicheId],
        stock: product.totalRemaining,
        dailyAvg,
        daysLeft,
        leadTime,
        isOverdue,
      });
    }
  }

  if (allAlerts.length === 0) {
    return '✅ Tất cả SP đều đủ hàng! Không có SP nào dưới ngưỡng ' + threshold;
  }

  allAlerts.sort((a, b) => {
    if (a.isOverdue && !b.isOverdue) return -1;
    if (!a.isOverdue && b.isOverdue) return 1;
    return a.daysLeft - b.daysLeft;
  });

  const overdueCount = allAlerts.filter(a => a.isOverdue).length;
  let msg = `📋 *BÁO CÁO NHẬP HÀNG*\n`;
  msg += `📅 ${new Date().toLocaleDateString('vi-VN')}\n`;
  msg += `📦 ${allAlerts.length} SP dưới ${threshold} | ⚠️ ${overdueCount} SP quá hạn\n\n`;

  // Group by urgency
  const overdue = allAlerts.filter(a => a.isOverdue);
  const upcoming = allAlerts.filter(a => !a.isOverdue);

  if (overdue.length > 0) {
    msg += `🔴 *QUÁ HẠN NHẬP (${overdue.length} SP):*\n`;
    overdue.slice(0, 20).forEach((a, i) => {
      msg += `${i + 1}. ${a.flag} *${a.sku}* ${a.name}\n`;
      msg += `   [${a.niche}] Tồn: ${fmtNum(a.stock)}`;
      if (a.dailyAvg > 0) msg += ` | TB: ${a.dailyAvg}/ngày | ~${a.daysLeft}d`;
      msg += `\n`;
    });
    msg += '\n';
  }

  if (upcoming.length > 0) {
    msg += `🟡 *CẦN CHUẨN BỊ (${upcoming.length} SP):*\n`;
    upcoming.slice(0, 20).forEach((a, i) => {
      msg += `${i + 1}. ${a.flag} *${a.sku}* ${a.name}\n`;
      msg += `   [${a.niche}] Tồn: ${fmtNum(a.stock)}`;
      if (a.dailyAvg > 0) msg += ` | TB: ${a.dailyAvg}/ngày | ~${a.daysLeft}d`;
      msg += `\n`;
    });
  }

  return msg;
}

// ══════════════════════════════════════
// DAILY STOCK REPORT (Báo cáo tồn kho hàng ngày)
// ══════════════════════════════════════

// Recipients for daily stock report (send to Thế first)
const DAILY_REPORT_RECIPIENTS = [
  { name: 'Ngọc Thế', phone: '84868989927@c.us' },
];

async function generateDailyStockReport() {
  const shops = await pancakePOS.getShops();
  const now = new Date();
  const vnDate = now.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  const vnTime = now.toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' });

  let grandTotalProducts = 0;
  let grandTotalStock = 0;
  let grandOutOfStock = 0;
  let grandLowStock = 0;
  const shopSummaries = [];

  for (const shop of shops) {
    try {
      const products = await pancakePOS.getAllProducts(shop.id);
      const flag = getFlag(shop.name);
      const shortName = getShortName(shop.name);

      const totalProducts = products.length;
      const totalStock = products.reduce((s, p) => s + Math.max(0, p.totalRemaining), 0);
      const outOfStock = products.filter(p => p.totalRemaining <= 0);
      const lowStock = products.filter(p => p.totalRemaining > 0 && p.totalRemaining < 100);

      // Group by niche
      const nicheStats = {};
      for (const p of products) {
        const nicheId = classifyNicheId(p.name, p.sku);
        if (!nicheStats[nicheId]) {
          nicheStats[nicheId] = { total: 0, stock: 0, out: 0, low: 0 };
        }
        nicheStats[nicheId].total++;
        nicheStats[nicheId].stock += Math.max(0, p.totalRemaining);
        if (p.totalRemaining <= 0) nicheStats[nicheId].out++;
        else if (p.totalRemaining < 100) nicheStats[nicheId].low++;
      }

      // Top 5 critical products (lowest stock)
      const critical = [...products]
        .sort((a, b) => a.totalRemaining - b.totalRemaining)
        .slice(0, 5);

      grandTotalProducts += totalProducts;
      grandTotalStock += totalStock;
      grandOutOfStock += outOfStock.length;
      grandLowStock += lowStock.length;

      shopSummaries.push({
        flag, shortName, totalProducts, totalStock,
        outOfStock: outOfStock.length,
        lowStock: lowStock.length,
        nicheStats, critical,
      });
    } catch (err) {
      console.error(`❌ Failed to fetch stock for ${shop.name}:`, err.message);
    }
  }

  // Build message
  let msg = `📊 *BÁO CÁO TỒN KHO HÀNG NGÀY*\n`;
  msg += `📅 ${vnDate} — ${vnTime}\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━\n\n`;

  // Grand summary
  msg += `📦 *TỔNG QUAN:*\n`;
  msg += `  • Tổng SP: *${fmtNum(grandTotalProducts)}*\n`;
  msg += `  • Tổng tồn kho: *${fmtNum(grandTotalStock)}*\n`;
  msg += `  • 🚫 Hết hàng: *${fmtNum(grandOutOfStock)}*\n`;
  msg += `  • ⚠️ Sắp hết (<100): *${fmtNum(grandLowStock)}*\n\n`;

  // Per-shop breakdown
  for (const s of shopSummaries) {
    msg += `${s.flag} *${s.shortName.toUpperCase()}*\n`;
    msg += `  📦 ${fmtNum(s.totalProducts)} SP | 🏭 ${fmtNum(s.totalStock)} tồn`;
    msg += ` | 🚫 ${s.outOfStock} hết | ⚠️ ${s.lowStock} thấp\n`;

    // Niche breakdown
    for (const [nicheId, ns] of Object.entries(s.nicheStats)) {
      const icon = NICHE_ICONS[nicheId] || '📋';
      const name = NICHE_NAMES[nicheId] || nicheId;
      msg += `  ${icon} ${name}: ${ns.total} SP, tồn ${fmtNum(ns.stock)}`;
      if (ns.out > 0) msg += `, 🚫${ns.out}`;
      if (ns.low > 0) msg += `, ⚠️${ns.low}`;
      msg += `\n`;
    }

    // Top 5 critical
    if (s.critical.length > 0 && s.critical[0].totalRemaining < 100) {
      msg += `  📉 _SP cần chú ý:_\n`;
      s.critical.forEach((p, i) => {
        if (p.totalRemaining >= 100) return;
        const icon = p.totalRemaining <= 0 ? '🔴' : '🟡';
        msg += `    ${i + 1}. ${icon} ${(p.sku || '-')} ${p.name.substring(0, 28)} → *${fmtNum(p.totalRemaining)}*\n`;
      });
    }
    msg += `\n`;
  }

  msg += `━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🤖 _Báo cáo tự động lúc 8h mỗi ngày_`;

  return msg;
}

async function sendDailyStockReport() {
  if (!isReady || !client) {
    console.log('⚠️ WhatsApp chưa sẵn sàng, bỏ qua báo cáo stock hàng ngày');
    return;
  }

  console.log('\n📊 ═══ Đang gửi báo cáo tồn kho hàng ngày... ═══');
  const startTime = Date.now();

  try {
    const report = await generateDailyStockReport();

    for (const recipient of DAILY_REPORT_RECIPIENTS) {
      try {
        await client.sendMessage(recipient.phone, report);
        console.log(`📩 Đã gửi báo cáo stock cho ${recipient.name} (${recipient.phone})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (err) {
        console.error(`❌ Lỗi gửi báo cáo cho ${recipient.name}:`, err.message);
      }
    }
  } catch (err) {
    console.error('❌ Lỗi tạo báo cáo stock:', err.message);
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`📊 ═══ Hoàn thành gửi báo cáo stock (${elapsed}s) ═══\n`);
}

// ── Scheduled Alert Scheduler ──
let schedulerInterval = null;
let lastAlertHour = -1;
let lastStockReportDate = null; // Track daily stock report (once per day)

function startScheduledAlerts() {
  if (schedulerInterval) clearInterval(schedulerInterval);

  console.log(`⏰ Đã bật cảnh báo tự động: ${ALERT_SETTINGS.alertHours.map(h => h + 'h').join(' & ')} (${ALERT_SETTINGS.timezone})`);
  console.log(`📊 Báo cáo stock hàng ngày: 8h sáng → ${DAILY_REPORT_RECIPIENTS.map(r => r.name).join(', ')}`);

  // Check every minute
  schedulerInterval = setInterval(() => {
    const now = new Date();
    // Convert to Vietnam time
    const vnTime = new Date(now.toLocaleString('en-US', { timeZone: ALERT_SETTINGS.timezone }));
    const hour = vnTime.getHours();
    const minute = vnTime.getMinutes();
    const today = vnTime.toDateString();

    // ── Daily Stock Report at 8 AM ──
    if (hour === 8 && minute < 2 && lastStockReportDate !== today) {
      lastStockReportDate = today;
      console.log(`📊 8h sáng - Đang gửi báo cáo stock hàng ngày...`);
      sendDailyStockReport().catch(err => {
        console.error('❌ Lỗi gửi báo cáo stock daily:', err);
      });
    }

    // ── Restock Alerts at configured hours ──
    if (ALERT_SETTINGS.alertHours.includes(hour) && minute < 2 && lastAlertHour !== hour) {
      lastAlertHour = hour;
      console.log(`⏰ Đến giờ gửi cảnh báo nhập hàng (${hour}:00)...`);
      sendRestockAlerts().catch(err => {
        console.error('❌ Lỗi gửi cảnh báo scheduled:', err);
      });
    }

    // Reset lastAlertHour when we're past the trigger window
    if (minute >= 5 && lastAlertHour === hour) {
      // Keep it so it doesn't retrigger
    }
  }, 60 * 1000); // Check every 60 seconds
}

// ── Reports (original commands) ──
function getHelpMessage() {
  return `🤖 *MKT STOCK BOT* - Trợ lý kho hàng

📋 *Các lệnh:*

📊 *stock* → Tổng quan tồn kho tất cả shops
📊 *stock saudi* → Tồn kho riêng Saudi

🚫 *hết hàng* → SP hết hàng tất cả shops
🚫 *hết hàng saudi* → SP hết hàng riêng Saudi

⚠️ *thấp* → SP sắp hết (<100) tất cả shops
⚠️ *thấp uae* → SP sắp hết riêng UAE

📦 *nhập hàng* → Báo cáo nhập hàng (tất cả SP)

🏪 *Shops:* saudi, uae, oman, kuwait
⏰ *Tự động:* ${ALERT_SETTINGS.alertHours.map(h => h + 'h').join(' & ')} hàng ngày`;
}

async function getStockReport(shopFilter) {
  const shops = await pancakePOS.getShops();
  const targetShops = filterShops(shops, shopFilter);

  if (targetShops.length === 0) {
    return `❌ Không tìm thấy shop "${shopFilter}"\n🏪 Shops: ${shops.map(s => getShortName(s.name).toLowerCase()).join(', ')}`;
  }

  const results = [];
  for (const shop of targetShops) {
    const products = await pancakePOS.getAllProducts(shop.id);
    results.push({
      shop,
      products,
      name: getShortName(shop.name),
      flag: getFlag(shop.name),
      total: products.length,
      totalRemain: products.reduce((s, p) => s + Math.max(0, p.totalRemaining), 0),
      outCount: products.filter(p => p.totalRemaining <= 0).length,
      lowCount: products.filter(p => p.totalRemaining > 0 && p.totalRemaining < 100).length,
    });
  }

  if (targetShops.length === 1) {
    const r = results[0];
    const sorted = [...r.products].sort((a, b) => a.totalRemaining - b.totalRemaining);
    const top10 = sorted.slice(0, 10);

    let msg = `${r.flag} *TỒN KHO ${r.name.toUpperCase()}*\n\n`;
    msg += `📦 Tổng SP: *${fmtNum(r.total)}*\n`;
    msg += `🏭 Tồn kho: *${fmtNum(r.totalRemain)}*\n`;
    msg += `🚫 Hết hàng: *${fmtNum(r.outCount)}*\n`;
    msg += `⚠️ Sắp hết (<100): *${fmtNum(r.lowCount)}*\n`;
    msg += `\n📉 *10 SP tồn thấp nhất:*\n`;
    top10.forEach((p, i) => {
      const icon = p.totalRemaining <= 0 ? '🔴' : p.totalRemaining < 100 ? '🟡' : '🟢';
      msg += `${i + 1}. ${icon} ${p.name.substring(0, 35)} → *${fmtNum(p.totalRemaining)}*\n`;
    });
    return msg;
  }

  let msg = `📊 *TỒN KHO TẤT CẢ SHOPS*\n\n`;
  let totalAll = 0, outAll = 0, lowAll = 0, prodAll = 0;
  results.forEach(r => {
    msg += `${r.flag} *${r.name}*: ${fmtNum(r.totalRemain)}`;
    if (r.outCount > 0) msg += ` 🚫${r.outCount}`;
    if (r.lowCount > 0) msg += ` ⚠️${r.lowCount}`;
    msg += `\n`;
    totalAll += r.totalRemain; outAll += r.outCount; lowAll += r.lowCount; prodAll += r.total;
  });
  msg += `\n📦 Tổng: *${fmtNum(prodAll)}* SP | 🏭 *${fmtNum(totalAll)}* tồn`;
  if (outAll > 0) msg += ` | 🚫 *${outAll}* hết`;
  if (lowAll > 0) msg += ` | ⚠️ *${lowAll}* thấp`;
  return msg;
}

async function getOutOfStockReport(shopFilter) {
  const shops = await pancakePOS.getShops();
  const targetShops = filterShops(shops, shopFilter);
  if (targetShops.length === 0) return `❌ Không tìm thấy shop "${shopFilter}"`;

  let msg = `🚫 *SP HẾT HÀNG*\n\n`;
  let totalOut = 0;
  for (const shop of targetShops) {
    const products = await pancakePOS.getAllProducts(shop.id);
    const outProducts = products.filter(p => p.totalRemaining <= 0).sort((a, b) => a.totalRemaining - b.totalRemaining);
    if (outProducts.length === 0) continue;
    totalOut += outProducts.length;
    msg += `${getFlag(shop.name)} *${getShortName(shop.name)}* (${outProducts.length} SP):\n`;
    outProducts.slice(0, 15).forEach((p, i) => {
      msg += `  ${i + 1}. ${p.name.substring(0, 30)} → *${fmtNum(p.totalRemaining)}*\n`;
    });
    if (outProducts.length > 15) msg += `  _... và ${outProducts.length - 15} SP khác_\n`;
    msg += `\n`;
  }
  if (totalOut === 0) msg += `✅ Không có SP nào hết hàng!`;
  return msg;
}

async function getLowStockReport(shopFilter) {
  const shops = await pancakePOS.getShops();
  const targetShops = filterShops(shops, shopFilter);
  if (targetShops.length === 0) return `❌ Không tìm thấy shop "${shopFilter}"`;

  let msg = `⚠️ *SP SẮP HẾT (<100)*\n\n`;
  let totalLow = 0;
  for (const shop of targetShops) {
    const products = await pancakePOS.getAllProducts(shop.id);
    const lowProducts = products.filter(p => p.totalRemaining > 0 && p.totalRemaining < 100).sort((a, b) => a.totalRemaining - b.totalRemaining);
    if (lowProducts.length === 0) continue;
    totalLow += lowProducts.length;
    msg += `${getFlag(shop.name)} *${getShortName(shop.name)}* (${lowProducts.length} SP):\n`;
    lowProducts.slice(0, 15).forEach((p, i) => {
      const icon = p.totalRemaining < 10 ? '🟠' : '🟡';
      msg += `  ${i + 1}. ${icon} ${p.name.substring(0, 30)} → *${fmtNum(p.totalRemaining)}*\n`;
    });
    if (lowProducts.length > 15) msg += `  _... và ${lowProducts.length - 15} SP khác_\n`;
    msg += `\n`;
  }
  if (totalLow === 0) msg += `✅ Không có SP nào sắp hết!`;
  return msg;
}

function filterShops(shops, filter) {
  if (!filter) return shops;
  const lower = filter.toLowerCase();
  return shops.filter(s => {
    const name = (s.name || '').toLowerCase();
    return name.includes(lower) || getShortName(s.name).toLowerCase() === lower;
  });
}

// ── Exports ──
function getStatus() {
  return { isReady, hasQR: !!qrString };
}

module.exports = { initWhatsApp, getStatus, sendRestockAlerts, sendDailyStockReport };
