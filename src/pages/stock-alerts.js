// ========================================
// Stock Alerts – Multi-Shop Dashboard (Table Layout)
// ========================================

// ── State ──
let activeMarket = 'all';
let alertData = null;
let isLoading = false;
let alertThreshold = 100;
let posShops = []; // Real shops from API
let sortColumn = 'totalRemaining';
let sortAsc = true;

async function fetchAPI(url) {
  const res = await fetch(url);
  return res.json();
}

// ── Main Render ──
export function renderStockAlerts() {
  return `
    <div class="animate-in" id="stockAlertsPage">
      <!-- Market Tabs (populated dynamically) -->
      <div class="sa-market-tabs" id="saMarketTabs">
        <button class="sa-market-tab active" data-market="all">
          <span class="sa-market-flag">🌍</span>
          <span>Tất cả</span>
        </button>
        <!-- Shop tabs will be added dynamically -->
        <div style="margin-left: auto; display: flex; gap: 8px; align-items: center;">
          <label style="color: var(--text-muted); font-size: 0.75rem;">Ngưỡng:</label>
          <select class="sa-threshold-select" id="saThresholdSelect">
            <option value="50" ${alertThreshold === 50 ? 'selected' : ''}>< 50</option>
            <option value="100" ${alertThreshold === 100 ? 'selected' : ''}>< 100</option>
            <option value="200" ${alertThreshold === 200 ? 'selected' : ''}>< 200</option>
            <option value="500" ${alertThreshold === 500 ? 'selected' : ''}>< 500</option>
          </select>
          <button class="btn btn-primary btn-sm" id="saRefreshBtn">↻ Kiểm tra kho</button>
        </div>
      </div>

      <!-- KPI Summary -->
      <div class="stat-cards" id="saKPICards">
        <div class="stat-card primary">
          <div class="stat-card-header"><div class="stat-card-icon">📦</div></div>
          <div class="stat-card-value" id="saTotalProducts">⏳</div>
          <div class="stat-card-label">Tổng sản phẩm</div>
        </div>
        <div class="stat-card blue">
          <div class="stat-card-header"><div class="stat-card-icon">🏭</div></div>
          <div class="stat-card-value" id="saTotalRemaining">⏳</div>
          <div class="stat-card-label">Tổng tồn kho</div>
        </div>
        <div class="stat-card amber">
          <div class="stat-card-header"><div class="stat-card-icon">⚠️</div><span class="stat-card-badge sa-badge-warn">< ${alertThreshold}</span></div>
          <div class="stat-card-value" id="saLowStockCount">⏳</div>
          <div class="stat-card-label">Sắp hết hàng</div>
        </div>
        <div class="stat-card rose">
          <div class="stat-card-header"><div class="stat-card-icon">🚫</div></div>
          <div class="stat-card-value" id="saOutOfStockCount">⏳</div>
          <div class="stat-card-label">Hết hàng (≤0)</div>
        </div>
      </div>

      <!-- Niche Sections -->
      <div id="saNicheSections">
        <div style="text-align: center; padding: 60px; color: var(--text-muted);">
          <div class="loading-spinner"></div>
          <div style="margin-top: 12px;">Đang kiểm tra kho hàng...</div>
        </div>
      </div>
    </div>
  `;
}

// Shop name → flag mapping
function getShopFlag(shopName) {
  const lower = (shopName || '').toLowerCase();
  if (lower.includes('saudi')) return '🇸🇦';
  if (lower.includes('uae') || lower.includes('thống nhất')) return '🇦🇪';
  if (lower.includes('oman')) return '🇴🇲';
  if (lower.includes('kuwait')) return '🇰🇼';
  if (lower.includes('qatar')) return '🇶🇦';
  if (lower.includes('bahrain')) return '🇧🇭';
  return '🏪';
}

function getShopShortName(shopName) {
  const lower = (shopName || '').toLowerCase();
  if (lower.includes('saudi')) return 'Saudi';
  if (lower.includes('uae') || lower.includes('thống nhất')) return 'UAE';
  if (lower.includes('oman')) return 'Oman';
  if (lower.includes('kuwait')) return 'Kuwait';
  if (lower.includes('qatar')) return 'Qatar';
  if (lower.includes('bahrain')) return 'Bahrain';
  return shopName;
}

// ── Init Events ──
export async function initStockAlertsEvents() {
  // Load shops first
  try {
    const shopsRes = await fetchAPI('/api/pos/shops');
    if (shopsRes.success) {
      posShops = shopsRes.data || [];
      renderShopTabs();
    }
  } catch (e) {
    console.error('Failed to load shops:', e);
  }

  // Threshold
  document.getElementById('saThresholdSelect')?.addEventListener('change', (e) => {
    alertThreshold = parseInt(e.target.value);
    loadAlertData();
  });

  // Refresh
  document.getElementById('saRefreshBtn')?.addEventListener('click', () => loadAlertData());

  // Load data
  await loadAlertData();
}

// ── Render Shop Tabs dynamically ──
function renderShopTabs() {
  const tabsContainer = document.getElementById('saMarketTabs');
  if (!tabsContainer || posShops.length === 0) return;

  // Find the threshold controls (last child)
  const controls = tabsContainer.querySelector('div[style*="margin-left: auto"]');

  // Remove existing shop tabs (keep "Tất cả" button and controls)
  const allBtn = tabsContainer.querySelector('[data-market="all"]');
  tabsContainer.innerHTML = '';
  if (allBtn) tabsContainer.appendChild(allBtn);

  // Add shop tabs
  posShops.forEach(shop => {
    const btn = document.createElement('button');
    btn.className = `sa-market-tab ${activeMarket === String(shop.id) ? 'active' : ''}`;
    btn.dataset.market = String(shop.id);
    btn.innerHTML = `<span class="sa-market-flag">${getShopFlag(shop.name)}</span><span>${getShopShortName(shop.name)}</span>`;
    tabsContainer.appendChild(btn);
  });

  // Re-add controls
  if (controls) tabsContainer.appendChild(controls);

  // Bind tab click events
  tabsContainer.querySelectorAll('.sa-market-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      activeMarket = tab.dataset.market;
      tabsContainer.querySelectorAll('.sa-market-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      loadAlertData();
    });
  });
}

// ── Load Data ──
async function loadAlertData() {
  if (isLoading) return;
  isLoading = true;

  const container = document.getElementById('saNicheSections');
  if (container) container.innerHTML = `<div style="text-align: center; padding: 60px; color: var(--text-muted);"><div class="loading-spinner"></div><div style="margin-top: 12px;">Đang kiểm tra kho hàng...</div></div>`;

  try {
    let url;
    if (activeMarket === 'all') {
      url = `/api/alerts/low-stock-all?threshold=${alertThreshold}`;
    } else {
      url = `/api/alerts/low-stock/${activeMarket}?threshold=${alertThreshold}`;
    }

    const data = await fetchAPI(url);
    if (data.success) {
      alertData = data;
      renderKPIs();
      renderNicheSections();
    }
  } catch (err) {
    console.error('Failed to load stock alerts:', err);
    if (container) container.innerHTML = `<div style="text-align: center; padding: 60px; color: var(--accent-rose);">⚠️ Không thể kết nối. Chạy: npm run server</div>`;
  }
  isLoading = false;
}

// ── Render KPIs ──
function renderKPIs() {
  if (!alertData) return;
  const el = id => document.getElementById(id);
  const s = alertData.summary;
  el('saTotalProducts').textContent = s.totalProducts.toLocaleString();
  el('saTotalRemaining').textContent = s.totalRemaining.toLocaleString();
  el('saLowStockCount').textContent = s.lowStockCount.toLocaleString();
  el('saOutOfStockCount').textContent = s.outOfStockCount.toLocaleString();
  const badge = document.querySelector('.sa-badge-warn');
  if (badge) badge.textContent = `< ${alertThreshold}`;
}

// ── Stock Status ──
function getStockStatus(remain) {
  if (remain <= 0) return { label: 'Hết hàng', cls: 'sa-status-critical' };
  if (remain < 10) return { label: 'Cực thấp', cls: 'sa-status-danger' };
  if (remain < 50) return { label: 'Thấp', cls: 'sa-status-warning' };
  if (remain < 100) return { label: 'Sắp hết', cls: 'sa-status-caution' };
  return { label: 'Đủ hàng', cls: 'sa-status-ok' };
}

// ── Niche label mapping ──
function getNicheLabel(nicheId) {
  const labels = { jewelry: 'TRANG SỨC', fashion: 'THỜI TRANG', cosmetics: 'MỸ PHẨM' };
  return labels[nicheId] || nicheId.toUpperCase();
}

// ── Render Niche Sections (Table Layout) ──
function renderNicheSections() {
  const container = document.getElementById('saNicheSections');
  if (!container || !alertData) return;

  const niches = alertData.niches || [];
  if (niches.length === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 60px; color: var(--text-muted);">📭 Không có sản phẩm</div>`;
    return;
  }

  const nicheOrder = ['jewelry', 'fashion', 'cosmetics'];
  niches.sort((a, b) => nicheOrder.indexOf(a.id) - nicheOrder.indexOf(b.id));

  container.innerHTML = niches.map(niche => {
    const products = niche.products || [];
    // Sort by SKU: numbers first (ascending), then letters (alphabetical)
    products.sort((a, b) => {
      const skuA = (a.sku || '').toString();
      const skuB = (b.sku || '').toString();
      const numA = parseInt(skuA);
      const numB = parseInt(skuB);
      const isNumA = !isNaN(numA);
      const isNumB = !isNaN(numB);
      if (isNumA && isNumB) return numA - numB;
      if (isNumA) return -1;
      if (isNumB) return 1;
      return skuA.localeCompare(skuB);
    });

    const lowCount = products.filter(p => p.totalRemaining < alertThreshold).length;
    const outCount = products.filter(p => p.totalRemaining <= 0).length;

    // Compute totals for this niche
    const totalStock = products.reduce((s, p) => s + p.totalRemaining, 0);
    const totalCanSell = products.reduce((s, p) => s + (p.totalCanSell || 0), 0);

    return `
      <div class="sa-niche-section">
        <div class="sa-niche-header">
          <div class="sa-niche-title">
            <span class="sa-niche-icon">${niche.icon}</span>
            <span>${niche.name}</span>
            <span class="sa-niche-count">${products.length} SP</span>
            ${lowCount > 0 ? `<span class="sa-niche-alert-badge">⚠️ ${lowCount} sắp hết</span>` : ''}
            ${outCount > 0 ? `<span class="sa-niche-danger-badge">🚫 ${outCount} hết hàng</span>` : ''}
          </div>
          <div class="sa-niche-summary">
            Tồn kho: <strong>${niche.totalRemaining.toLocaleString()}</strong>
          </div>
        </div>
        <div class="sa-table-wrapper">
          <table class="sa-table">
            <thead>
              <tr>
                <th class="sa-th-id">Mã SP</th>
                <th class="sa-th-name">Tên sản phẩm</th>
                <th class="sa-th-img">Hình ảnh</th>
                <th class="sa-th-niche">Danh mục</th>
                <th class="sa-th-stock">Tổng tồn kho</th>
                <th class="sa-th-cansell">Có thể bán</th>
              </tr>
            </thead>
            <tbody>
              ${products.map(p => {
                const status = getStockStatus(p.totalRemaining);
                const imgHtml = p.image
                  ? `<img src="${p.image}" alt="" class="sa-tbl-img">`
                  : `<div class="sa-tbl-img-placeholder">📦</div>`;
                const stockClass = p.totalRemaining <= 0 ? 'sa-val-critical'
                  : p.totalRemaining < alertThreshold ? 'sa-val-warning' 
                  : 'sa-val-ok';
                const canSellClass = (p.totalCanSell || 0) <= 0 ? 'sa-val-critical'
                  : (p.totalCanSell || 0) < alertThreshold ? 'sa-val-warning'
                  : 'sa-val-ok';

                return `
                  <tr class="sa-tbl-row ${status.cls}">
                    <td class="sa-td-id">
                      <span class="sa-sku-badge">${p.sku || '-'}</span>
                    </td>
                    <td class="sa-td-name">
                      <div class="sa-product-name-text" title="${p.name}">${p.name}</div>
                    </td>
                    <td class="sa-td-img">${imgHtml}</td>
                    <td class="sa-td-niche">
                      <span class="sa-niche-label">${getNicheLabel(niche.id)}</span>
                    </td>
                    <td class="sa-td-stock">
                      <span class="sa-stock-val ${stockClass}">${p.totalRemaining.toLocaleString()}</span>
                    </td>
                    <td class="sa-td-cansell">
                      <span class="sa-stock-val ${canSellClass}">${(p.totalCanSell || 0).toLocaleString()}</span>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
            <tfoot>
              <tr class="sa-tbl-footer">
                <td colspan="4" class="sa-footer-label">Tổng</td>
                <td class="sa-td-stock"><strong>${totalStock.toLocaleString()}</strong></td>
                <td class="sa-td-cansell"><strong>${totalCanSell.toLocaleString()}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  }).join('');
}
