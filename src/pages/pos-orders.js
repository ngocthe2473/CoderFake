// ========================================
// POS Orders & Products – Full Reporting
// Tab 1: Đơn hàng (Orders + Status)
// Tab 2: Sản phẩm (Products + Inventory)
// ========================================

import Chart from 'chart.js/auto';

// ── State ──
let posShops = [];
let selectedShopId = null; // The active Pancake shop ID
let currentOrders = [];
let currentPage = 1;
let totalPages = 1;
let totalEntries = 0;
let currentAggs = null;
let activeStatusFilter = '';
let activeDateRange = 'today';
let dateFrom = new Date().toISOString().split('T')[0];
let dateTo = new Date().toISOString().split('T')[0];
let isLoading = false;
let revenueChart = null;

// Filter state
let activeMarketerId = '';
let activePageId = '';
let availableMarketers = [];
let availablePages = [];
let filterPanelOpen = false;

// Products state
let currentProducts = [];
let prodPage = 1;
let prodTotalPages = 1;
let prodTotalEntries = 0;
let activeTab = 'orders'; // 'orders' | 'products'

async function fetchAPI(url) {
  const res = await fetch(url);
  return res.json();
}

// ── Status Pipeline Config ──
const STATUS_PIPELINE = [
  { key: '0',  label: 'Mới',          icon: '🆕', color: '#818cf8', group: 'new' },
  { key: '20', label: 'Đã order',     icon: '📋', color: '#6366f1', group: 'new' },
  { key: '2',  label: 'Cần xử lý',    icon: '⚠️', color: '#f59e0b', group: 'processing' },
  { key: '3',  label: 'Đã xác nhận',  icon: '✅', color: '#22c55e', group: 'confirmed' },
  { key: '4',  label: 'Chờ giao',     icon: '📦', color: '#06b6d4', group: 'shipping' },
  { key: '5',  label: 'Đang giao',    icon: '🚚', color: '#3b82f6', group: 'shipping' },
  { key: '16', label: 'Chờ đối soát', icon: '💳', color: '#8b5cf6', group: 'shipping' },
  { key: '6',  label: 'Đã giao',      icon: '🎉', color: '#10b981', group: 'done' },
  { key: '8',  label: 'Đã hủy',       icon: '❌', color: '#ef4444', group: 'cancelled' },
  { key: '7',  label: 'Hoàn hàng',    icon: '↩️', color: '#f97316', group: 'cancelled' },
  { key: '11', label: 'Trả hàng',     icon: '📤', color: '#f97316', group: 'cancelled' },
];

function getStatusConfig(key) {
  return STATUS_PIPELINE.find(s => s.key === String(key)) || { label: `Status ${key}`, icon: '❓', color: '#94a3b8', group: 'other' };
}

// ── Main Render ──
export function renderPosOrders(currentShop) {
  // Store the selected shop from header for later use in init
  window.__posSelectedShop = currentShop || 'all';
  return `
    <div class="animate-in" id="posPage">
      <!-- Main Tabs -->
      <div class="pos-main-tabs">
        <button class="pos-tab active" data-tab="orders">📦 Đơn hàng</button>
        <button class="pos-tab" data-tab="products">📋 Sản phẩm & Kho</button>
      </div>

      <!-- ========== TAB: ORDERS ========== -->
      <div id="posOrdersTab">
        <!-- Filter Bar -->
        <div class="pos-date-bar">
          <div class="date-tabs">
            <button class="date-tab" data-range="all">Tất cả</button>
            <button class="date-tab active" data-range="today">Hôm nay</button>
            <button class="date-tab" data-range="7d">7 ngày</button>
            <button class="date-tab" data-range="30d">30 ngày</button>
            <button class="date-tab" data-range="custom">Tùy chọn</button>
          </div>
          <div class="date-custom-range" id="posDateCustom" style="display: none;">
            <input type="date" id="posDateFrom" class="input" style="width: 150px; padding: 6px 10px;">
            <span style="color: var(--text-muted);">→</span>
            <input type="date" id="posDateTo" class="input" style="width: 150px; padding: 6px 10px;">
            <button class="btn btn-primary btn-sm" id="posDateApply">Áp dụng</button>
          </div>
          <div style="margin-left: auto; display: flex; gap: 8px;">
            <button class="btn btn-ghost btn-sm" id="posFilterToggle" title="Bộ lọc nâng cao">🔽 Bộ lọc</button>
            <button class="btn btn-secondary btn-sm" id="posExportBtn">📥 Xuất CSV</button>
            <button class="btn btn-primary btn-sm" id="posRefreshBtn">↻ Sync</button>
          </div>
        </div>

        <!-- Advanced Filter Panel -->
        <div class="filter-panel" id="posFilterPanel" style="display: none;">
          <div class="filter-panel-grid">
            <div class="filter-group">
              <label class="filter-label">👤 Nhân viên (Marketer)</label>
              <select class="filter-select" id="posMarketerSelect">
                <option value="">Tất cả nhân viên</option>
              </select>
            </div>
            <div class="filter-group">
              <label class="filter-label">📘 Nguồn đơn hàng (Page)</label>
              <select class="filter-select" id="posPageSelect">
                <option value="">Tất cả pages</option>
              </select>
            </div>
            <div class="filter-group">
              <label class="filter-label">📊 Trạng thái</label>
              <select class="filter-select" id="posStatusSelect">
                <option value="">Tất cả trạng thái</option>
                ${STATUS_PIPELINE.map(s => `<option value="${s.key}">${s.icon} ${s.label}</option>`).join('')}
              </select>
            </div>
          </div>
          <div id="posActiveFilters" class="active-filters"></div>
        </div>

        <!-- Marketer Detail Card (shown when marketer selected) -->
        <div id="posMarketerDetail" class="marketer-detail-card" style="display: none;"></div>

        <!-- KPI Cards -->
        <div class="stat-cards">
          <div class="stat-card green">
            <div class="stat-card-header"><div class="stat-card-icon">💵</div><span class="stat-card-badge">SAR</span></div>
            <div class="stat-card-value" id="posTotalCOD">⏳</div>
            <div class="stat-card-label">Tổng COD thu hộ</div>
          </div>
          <div class="stat-card blue">
            <div class="stat-card-header"><div class="stat-card-icon">📦</div></div>
            <div class="stat-card-value" id="posTotalOrders">⏳</div>
            <div class="stat-card-label">Tổng đơn hàng</div>
          </div>
          <div class="stat-card primary">
            <div class="stat-card-header"><div class="stat-card-icon">✅</div></div>
            <div class="stat-card-value" id="posConfirmedOrders">⏳</div>
            <div class="stat-card-label">Đã xác nhận</div>
          </div>
          <div class="stat-card amber">
            <div class="stat-card-header"><div class="stat-card-icon">🚚</div></div>
            <div class="stat-card-value" id="posShippingOrders">⏳</div>
            <div class="stat-card-label">Đang giao hàng</div>
          </div>
        </div>

        <!-- Pipeline + Funnel -->
        <div class="pos-report-row">
          <div class="card" style="flex: 3;">
            <h3 style="color: var(--text-heading); font-size: 1rem; margin-bottom: 16px;">📊 Order Pipeline</h3>
            <div id="posPipelineBars"><div style="text-align: center; padding: 20px; color: var(--text-muted);">Đang tải...</div></div>
          </div>
          <div class="card" style="flex: 2;">
            <h3 style="color: var(--text-heading); font-size: 1rem; margin-bottom: 16px;">🔄 Tỷ lệ chuyển đổi</h3>
            <div id="posConversionFunnel"><div style="text-align: center; padding: 20px; color: var(--text-muted);">Đang tải...</div></div>
          </div>
        </div>

        <!-- Revenue Chart -->
        <div class="card mb-lg">
          <h3 style="color: var(--text-heading); font-size: 1rem; margin-bottom: 16px;">
            <svg viewBox="0 0 24 24" fill="#1877f2" style="width: 18px; height: 18px; vertical-align: middle;"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            COD theo Facebook Page
          </h3>
          <div style="height: 260px; position: relative;"><canvas id="posRevenueChart"></canvas></div>
        </div>

        <!-- Order Table -->
        <div class="toolbar">
          <div class="search-box" style="flex: 1; max-width: 500px;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input type="text" placeholder="Tìm mã đơn, tên khách hàng, SĐT..." id="posSearchInput">
          </div>
        </div>
        <div class="table-container">
          <div class="table-header">
            <h3>🧾 Chi tiết đơn hàng <span id="posEntryCount" style="font-size: 0.8rem; color: var(--text-muted); font-weight: 400;"></span></h3>
            <div style="display: flex; gap: 8px; align-items: center;">
              <span id="posPageInfo" style="font-size: 0.8rem; color: var(--text-muted);"></span>
              <button class="btn btn-ghost btn-sm" id="posPrevPage" disabled>‹ Trước</button>
              <button class="btn btn-ghost btn-sm" id="posNextPage">Sau ›</button>
            </div>
          </div>
          <div style="overflow-x: auto;">
            <table>
              <thead><tr>
                <th style="width: 80px;">Mã đơn</th>
                <th>Khách hàng</th>
                <th>Sản phẩm</th>
                <th style="text-align: right;">COD</th>
                <th>Trạng thái</th>
                <th>Facebook Page</th>
                <th>Marketer</th>
                <th>Khu vực</th>
                <th>Ngày tạo</th>
              </tr></thead>
              <tbody id="posOrdersBody">
                <tr><td colspan="8" style="text-align: center; padding: 48px; color: var(--text-muted);">
                  <div class="loading-spinner"></div>
                  <div style="margin-top: 12px;">Đang kết nối Pancake POS...</div>
                </td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ========== TAB: PRODUCTS ========== -->
      <div id="posProductsTab" style="display: none;">
        <!-- Product KPI -->
        <div class="stat-cards" id="prodKPICards">
          <div class="stat-card primary">
            <div class="stat-card-header"><div class="stat-card-icon">📋</div></div>
            <div class="stat-card-value" id="prodTotalProducts">⏳</div>
            <div class="stat-card-label">Tổng sản phẩm</div>
          </div>
          <div class="stat-card blue">
            <div class="stat-card-header"><div class="stat-card-icon">🏭</div></div>
            <div class="stat-card-value" id="prodTotalStock">⏳</div>
            <div class="stat-card-label">Tổng tồn kho</div>
          </div>
          <div class="stat-card green">
            <div class="stat-card-header"><div class="stat-card-icon">✅</div></div>
            <div class="stat-card-value" id="prodCanSell">⏳</div>
            <div class="stat-card-label">Có thể bán</div>
          </div>
          <div class="stat-card rose">
            <div class="stat-card-header"><div class="stat-card-icon">⚠️</div></div>
            <div class="stat-card-value" id="prodLowStock">⏳</div>
            <div class="stat-card-label">Sắp hết hàng (&lt;10)</div>
          </div>
        </div>

        <!-- Products Table -->
        <div class="table-container">
          <div class="table-header">
            <h3>📦 Kho hàng <span id="prodEntryCount" style="font-size: 0.8rem; color: var(--text-muted); font-weight: 400;"></span></h3>
            <div style="display: flex; gap: 8px; align-items: center;">
              <button class="btn btn-secondary btn-sm" id="prodExportBtn">📥 Xuất CSV</button>
              <button class="btn btn-primary btn-sm" id="prodRefreshBtn">↻ Sync</button>
            </div>
          </div>
          <div style="overflow-x: auto;">
            <table>
              <thead><tr>
                <th style="width: 50px;">Ảnh</th>
                <th>Mã SP</th>
                <th>Tên sản phẩm</th>
                <th>Danh mục</th>
                <th style="text-align: right;">Tồn kho</th>
                <th style="text-align: right;">Có thể bán</th>
                <th style="text-align: right;">Giá bán</th>
                <th>Trạng thái</th>
              </tr></thead>
              <tbody id="prodTableBody">
                <tr><td colspan="8" style="text-align: center; padding: 48px; color: var(--text-muted);">
                  <div class="loading-spinner"></div>
                  <div style="margin-top: 12px;">Đang tải sản phẩm...</div>
                </td></tr>
              </tbody>
            </table>
          </div>
          <div class="table-footer" style="display: flex; justify-content: space-between; align-items: center; padding: 12px var(--space-md); border-top: var(--glass-border);">
            <span id="prodPageInfo" style="font-size: 0.8rem; color: var(--text-muted);"></span>
            <div style="display: flex; gap: 8px;">
              <button class="btn btn-ghost btn-sm" id="prodPrevPage" disabled>‹ Trước</button>
              <button class="btn btn-ghost btn-sm" id="prodNextPage">Sau ›</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ═══════════════════════════════════════
// INIT EVENTS
// ═══════════════════════════════════════
// Map header shop selection to actual Pancake shop ID
function getActiveShopId() {
  if (selectedShopId) return selectedShopId;
  if (posShops.length > 0) return posShops[0].id;
  return null;
}

export async function initPosOrdersEvents() {
  try {
    const shopsData = await fetchAPI('/api/pos/shops');
    if (shopsData.success) posShops = shopsData.data;
  } catch (err) {
    console.error('Failed to load POS shops:', err);
  }

  // ── Map selected shop from header to Pancake shop ──
  const headerShop = window.__posSelectedShop || 'all';
  if (headerShop !== 'all' && posShops.length > 0) {
    // Match by keyword in name (e.g. 'saudi' matches 'SAUDI - Ả Rập Xê Út')
    const matched = posShops.find(s => 
      s.name && s.name.toLowerCase().includes(headerShop.toLowerCase())
    );
    if (matched) selectedShopId = matched.id;
  }
  if (!selectedShopId && posShops.length > 0) {
    selectedShopId = posShops[0].id;
  }

  // ── Tab Switching ──
  document.querySelectorAll('.pos-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.pos-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeTab = tab.dataset.tab;
      document.getElementById('posOrdersTab').style.display = activeTab === 'orders' ? 'block' : 'none';
      document.getElementById('posProductsTab').style.display = activeTab === 'products' ? 'block' : 'none';
      if (activeTab === 'products' && currentProducts.length === 0) {
        const sid = getActiveShopId();
        if (sid) loadProducts(sid);
      }
    });
  });

  // ── Load Filter Options ──
  const shopId = getActiveShopId();
  if (shopId) {
    // Load marketer stats (includes today's orders, pages)
    try {
      const staffRes = await fetchAPI(`/api/pos/shops/${shopId}/staff`);
      if (staffRes.success && staffRes.data) {
        availableMarketers = staffRes.data;
        const sel = document.getElementById('posMarketerSelect');
        if (sel) availableMarketers.forEach(m => {
          sel.insertAdjacentHTML('beforeend', `<option value="${m.id}">👤 ${m.name} (${m.todayOrders} đơn hôm nay)</option>`);
        });
      }
    } catch (e) { console.log('Staff load failed'); }

    // Load pages
    try {
      const pagesRes = await fetchAPI(`/api/pos/shops/${shopId}/pages`);
      if (pagesRes.success && pagesRes.data) {
        availablePages = pagesRes.data;
        const sel = document.getElementById('posPageSelect');
        if (sel) availablePages.forEach(p => {
          sel.insertAdjacentHTML('beforeend', `<option value="${p.id}">📘 ${p.name}</option>`);
        });
      }
    } catch (e) { console.log('Pages load failed'); }

    // Load initial orders
    await loadOrders(shopId);
  }

  // ── Filter Panel Toggle ──
  document.getElementById('posFilterToggle')?.addEventListener('click', () => {
    filterPanelOpen = !filterPanelOpen;
    const panel = document.getElementById('posFilterPanel');
    const btn = document.getElementById('posFilterToggle');
    if (panel) panel.style.display = filterPanelOpen ? 'block' : 'none';
    if (btn) btn.textContent = filterPanelOpen ? '🔼 Ẩn lọc' : '🔽 Bộ lọc';
  });

  // ── Filter Changes ──
  document.getElementById('posStatusSelect')?.addEventListener('change', (e) => {
    activeStatusFilter = e.target.value;
    currentPage = 1;
    applyFilters();
  });
  document.getElementById('posMarketerSelect')?.addEventListener('change', (e) => {
    activeMarketerId = e.target.value;
    currentPage = 1;
    renderMarketerDetail();
    applyFilters();
  });
  document.getElementById('posPageSelect')?.addEventListener('change', (e) => {
    activePageId = e.target.value;
    currentPage = 1;
    applyFilters();
  });

  // ── Pagination ──
  document.getElementById('posNextPage')?.addEventListener('click', () => {
    if (currentPage < totalPages && posShops.length > 0) { currentPage++; applyFilters(); }
  });
  document.getElementById('posPrevPage')?.addEventListener('click', () => {
    if (currentPage > 1 && posShops.length > 0) { currentPage--; applyFilters(); }
  });

  // ── Date range tabs ──
  document.querySelectorAll('.date-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.date-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const range = tab.dataset.range;
      const customEl = document.getElementById('posDateCustom');
      if (range === 'custom') { customEl.style.display = 'flex'; return; }
      customEl.style.display = 'none';
      const today = new Date();
      if (range === 'all') { dateFrom = ''; dateTo = ''; }
      else if (range === 'today') { dateFrom = toDateStr(today); dateTo = toDateStr(today); }
      else if (range === '7d') { const f = new Date(today); f.setDate(f.getDate()-7); dateFrom = toDateStr(f); dateTo = toDateStr(today); }
      else if (range === '30d') { const f = new Date(today); f.setDate(f.getDate()-30); dateFrom = toDateStr(f); dateTo = toDateStr(today); }
      currentPage = 1;
      applyFilters();
    });
  });
  document.getElementById('posDateApply')?.addEventListener('click', () => {
    dateFrom = document.getElementById('posDateFrom')?.value || '';
    dateTo = document.getElementById('posDateTo')?.value || '';
    currentPage = 1;
    applyFilters();
  });

  document.getElementById('posRefreshBtn')?.addEventListener('click', () => applyFilters());
  document.getElementById('posExportBtn')?.addEventListener('click', exportOrdersCSV);

  // ── Products Events ──
  document.getElementById('prodNextPage')?.addEventListener('click', () => {
    const sid = getActiveShopId();
    if (prodPage < prodTotalPages && sid) { prodPage++; loadProducts(sid, prodPage); }
  });
  document.getElementById('prodPrevPage')?.addEventListener('click', () => {
    const sid = getActiveShopId();
    if (prodPage > 1 && sid) { prodPage--; loadProducts(sid, prodPage); }
  });
  document.getElementById('prodRefreshBtn')?.addEventListener('click', () => {
    const sid = getActiveShopId();
    if (sid) loadProducts(sid, prodPage);
  });
  document.getElementById('prodExportBtn')?.addEventListener('click', exportProductsCSV);
}

// ── Apply all filters ──
function applyFilters() {
  const shopId = getActiveShopId();
  if (!shopId) return;
  loadOrders(shopId, currentPage);
  renderActiveFilters();
}

// ── Marketer Detail Card ──
function renderMarketerDetail() {
  const container = document.getElementById('posMarketerDetail');
  if (!container) return;

  if (!activeMarketerId) {
    container.style.display = 'none';
    container.innerHTML = '';
    return;
  }

  const m = availableMarketers.find(x => x.id === activeMarketerId);
  if (!m) { container.style.display = 'none'; return; }

  container.style.display = 'block';
  container.innerHTML = `
    <div class="marketer-header">
      <div class="marketer-info">
        <div class="marketer-avatar">👤</div>
        <div>
          <div class="marketer-name">${m.name}</div>
          <div class="marketer-email">${m.email || ''}</div>
        </div>
      </div>
      <div class="marketer-stats">
        <div class="marketer-stat">
          <div class="marketer-stat-value">${m.todayOrders}</div>
          <div class="marketer-stat-label">Đơn hôm nay</div>
        </div>
        <div class="marketer-stat">
          <div class="marketer-stat-value">${formatSAR(m.todayCOD)}</div>
          <div class="marketer-stat-label">COD hôm nay</div>
        </div>
        <div class="marketer-stat">
          <div class="marketer-stat-value">${m.pages.length}</div>
          <div class="marketer-stat-label">Pages quản lý</div>
        </div>
      </div>
    </div>
    ${m.pages.length > 0 ? `
      <div class="marketer-pages">
        <div class="marketer-pages-title">📘 Các Page đang bán</div>
        <table class="marketer-pages-table">
          <thead><tr>
            <th>Facebook Page</th>
            <th style="text-align: right;">Đơn hôm nay</th>
            <th style="text-align: right;">COD hôm nay</th>
          </tr></thead>
          <tbody>
            ${m.pages.map(p => `<tr>
              <td><div class="fb-page-cell" style="gap: 8px;">
                <svg viewBox="0 0 24 24" fill="#1877f2" style="width:14px;height:14px;flex-shrink:0;"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                <span>${p.name}</span>
              </div></td>
              <td style="text-align: right; font-weight: 700; color: var(--accent-primary-light);">${p.orderCount}</td>
              <td style="text-align: right; color: var(--accent-emerald);">${formatSAR(p.cod)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    ` : ''}
  `;
}

function renderActiveFilters() {
  const container = document.getElementById('posActiveFilters');
  if (!container) return;
  const tags = [];
  if (activeMarketerId) {
    const m = availableMarketers.find(x => x.id === activeMarketerId);
    tags.push({ label: `👤 ${m?.name || activeMarketerId}`, clear: () => { activeMarketerId = ''; document.getElementById('posMarketerSelect').value = ''; } });
  }
  if (activePageId) {
    const p = availablePages.find(x => String(x.id) === activePageId);
    tags.push({ label: `📘 ${p?.name || activePageId}`, clear: () => { activePageId = ''; document.getElementById('posPageSelect').value = ''; } });
  }
  if (activeStatusFilter) {
    const s = STATUS_PIPELINE.find(x => x.key === activeStatusFilter);
    tags.push({ label: `${s?.icon || ''} ${s?.label || activeStatusFilter}`, clear: () => { activeStatusFilter = ''; document.getElementById('posStatusSelect').value = ''; } });
  }
  if (dateFrom) {
    tags.push({ label: `📅 ${dateFrom} → ${dateTo || 'nay'}`, clear: () => { dateFrom = ''; dateTo = ''; document.querySelectorAll('.date-tab').forEach(t => t.classList.remove('active')); document.querySelector('.date-tab[data-range="all"]')?.classList.add('active'); } });
  }
  if (tags.length === 0) { container.innerHTML = ''; return; }
  container.innerHTML = tags.map((t, i) => `<span class="filter-tag">${t.label} <button class="filter-tag-remove" data-idx="${i}">×</button></span>`).join('') +
    `<button class="filter-clear-all" id="posClearAllFilters">Xóa tất cả</button>`;
  container.querySelectorAll('.filter-tag-remove').forEach(btn => {
    btn.addEventListener('click', () => { tags[parseInt(btn.dataset.idx)].clear(); currentPage = 1; applyFilters(); });
  });
  document.getElementById('posClearAllFilters')?.addEventListener('click', () => {
    activeMarketerId = ''; activePageId = ''; activeStatusFilter = ''; dateFrom = ''; dateTo = '';
    document.getElementById('posMarketerSelect').value = '';
    document.getElementById('posPageSelect').value = '';
    document.getElementById('posStatusSelect').value = '';
    document.querySelectorAll('.date-tab').forEach(t => t.classList.remove('active'));
    document.querySelector('.date-tab[data-range="all"]')?.classList.add('active');
    currentPage = 1; applyFilters();
  });
}

// ═══════════════════════════════════════
// ORDERS TAB
// ═══════════════════════════════════════
async function loadOrders(shopId, page = 1) {
  if (isLoading) return;
  isLoading = true;
  const tbody = document.getElementById('posOrdersBody');
  if (tbody) tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 48px; color: var(--text-muted);"><div class="loading-spinner"></div><div style="margin-top: 12px;">Đang tải dữ liệu đơn hàng...</div></td></tr>`;

  try {
    let url = `/api/pos/shops/${shopId}/orders?page=${page}&pageSize=20`;
    if (activeStatusFilter) url += `&status=${activeStatusFilter}`;
    if (dateFrom) url += `&fromDate=${dateFrom}`;
    if (dateTo) url += `&toDate=${dateTo}`;
    if (activeMarketerId) url += `&marketerId=${activeMarketerId}`;
    if (activePageId) url += `&pageId=${activePageId}`;
    const data = await fetchAPI(url);
    if (data.success) {
      currentOrders = data.orders;
      currentPage = data.pagination.page;
      totalPages = data.pagination.totalPages;
      totalEntries = data.pagination.totalEntries;
      currentAggs = data.aggs;
      renderKPIs(); renderPipeline(); renderConversionFunnel(); renderRevenueChart(); renderOrdersTable();
    }
  } catch (err) {
    console.error('Failed to load orders:', err);
    if (tbody) tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; padding: 48px; color: var(--accent-rose);">⚠️ Không thể kết nối. Chạy: npm run server</td></tr>`;
  }
  isLoading = false;
}

function renderKPIs() {
  const el = id => document.getElementById(id);
  if (!currentAggs) return;
  const sarBucket = currentAggs.order_currency?.buckets?.find(b => b.key === 'SAR');
  el('posTotalCOD').textContent = formatSAR(sarBucket?.cod?.value || 0);
  el('posTotalOrders').textContent = totalEntries.toLocaleString();
  const sb = currentAggs.status?.buckets || [];
  el('posConfirmedOrders').textContent = (sb.find(b => b.key === '3')?.doc_count || 0).toLocaleString();
  el('posShippingOrders').textContent = ((sb.find(b => b.key === '5')?.doc_count || 0) + (sb.find(b => b.key === '4')?.doc_count || 0) + (sb.find(b => b.key === '16')?.doc_count || 0)).toLocaleString();
}

function renderPipeline() {
  const container = document.getElementById('posPipelineBars');
  if (!container || !currentAggs?.status?.buckets) return;
  const buckets = currentAggs.status.buckets;
  const total = buckets.reduce((s, b) => s + b.doc_count, 0);
  const groups = [
    { label: 'Mới / Ordered', icon: '🆕', color: '#818cf8', keys: ['0', '1', '20'] },
    { label: 'Cần xử lý', icon: '⚠️', color: '#f59e0b', keys: ['2'] },
    { label: 'Đã xác nhận', icon: '✅', color: '#22c55e', keys: ['3'] },
    { label: 'Giao hàng', icon: '🚚', color: '#3b82f6', keys: ['4', '5', '16'] },
    { label: 'Đã giao', icon: '🎉', color: '#10b981', keys: ['6'] },
    { label: 'Hủy / Hoàn', icon: '❌', color: '#ef4444', keys: ['7', '8', '11', '13'] },
  ];
  container.innerHTML = `<div class="pipeline-grid">${groups.map(g => {
    const count = g.keys.reduce((s, k) => s + (buckets.find(b => b.key === k)?.doc_count || 0), 0);
    const pct = total > 0 ? (count / total * 100) : 0;
    return `<div class="pipeline-card" data-status="${g.keys[0]}" title="Click để lọc">
      <div class="pipeline-card-icon" style="color:${g.color};">${g.icon}</div>
      <div class="pipeline-card-count" style="color:${g.color};">${count.toLocaleString()}</div>
      <div class="pipeline-card-label">${g.label}</div>
      <div class="pipeline-card-bar-track"><div class="pipeline-card-bar-fill" style="width:${pct}%;background:${g.color};"></div></div>
      <div class="pipeline-card-pct">${pct.toFixed(1)}%</div>
    </div>`;
  }).join('')}</div>`;
  container.querySelectorAll('.pipeline-card').forEach(card => {
    card.addEventListener('click', () => {
      activeStatusFilter = card.dataset.status; currentPage = 1;
      const sel = document.getElementById('posStatusSelect'); if (sel) sel.value = card.dataset.status;
      applyFilters();
    });
  });
}

function renderConversionFunnel() {
  const container = document.getElementById('posConversionFunnel');
  if (!container || !currentAggs?.status?.buckets) return;
  const buckets = currentAggs.status.buckets;
  const gc = (...keys) => keys.reduce((s, k) => s + (buckets.find(b => b.key === String(k))?.doc_count || 0), 0);
  const total = buckets.reduce((s, b) => s + b.doc_count, 0);
  const confirmed = gc(3);
  const delivered = gc(6);
  const cancelled = gc(7, 8, 11, 13);
  const inPipeline = gc(3, 4, 5, 16, 6);
  const steps = [
    { label: 'Tỷ lệ xác nhận', value: total > 0 ? confirmed / total * 100 : 0, color: '#22c55e', desc: `${confirmed.toLocaleString()} / ${total.toLocaleString()} đơn` },
    { label: 'Tỷ lệ giao thành công', value: inPipeline > 0 ? delivered / inPipeline * 100 : 0, color: '#3b82f6', desc: `${delivered.toLocaleString()} / ${inPipeline.toLocaleString()} đơn` },
    { label: 'Tỷ lệ hủy / hoàn', value: total > 0 ? cancelled / total * 100 : 0, color: '#ef4444', desc: `${cancelled.toLocaleString()} / ${total.toLocaleString()} đơn` },
  ];
  container.innerHTML = steps.map(s => `<div class="funnel-item">
    <div class="funnel-header"><span class="funnel-label">${s.label}</span><span class="funnel-value" style="color:${s.color};">${s.value.toFixed(1)}%</span></div>
    <div class="funnel-bar-track"><div class="funnel-bar-fill" style="width:${s.value}%;background:${s.color};"></div></div>
    <div class="funnel-desc">${s.desc}</div>
  </div>`).join('');
}

function renderRevenueChart() {
  const canvas = document.getElementById('posRevenueChart');
  if (!canvas || !currentOrders.length) return;
  const pageCOD = {}, pageCount = {};
  currentOrders.forEach(o => {
    const name = o.page?.name || 'Không rõ';
    pageCOD[name] = (pageCOD[name] || 0) + (o.cod || 0);
    pageCount[name] = (pageCount[name] || 0) + 1;
  });
  const sorted = Object.entries(pageCOD).sort((a, b) => b[1] - a[1]);
  const labels = sorted.map(([n]) => n.length > 25 ? n.substring(0, 25) + '…' : n);
  const data = sorted.map(([, c]) => c);
  const counts = sorted.map(([n]) => pageCount[n]);
  if (revenueChart) { revenueChart.destroy(); revenueChart = null; }
  const colors = ['#3b82f6','#22c55e','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#f97316','#ec4899','#14b8a6','#6366f1'];
  revenueChart = new Chart(canvas, {
    type: 'bar',
    data: { labels, datasets: [{ label: 'COD (﷼)', data, backgroundColor: labels.map((_,i) => colors[i%colors.length]+'40'), borderColor: labels.map((_,i) => colors[i%colors.length]), borderWidth: 1.5, borderRadius: 6 }] },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `COD: ${formatSAR(ctx.parsed.x)} · ${counts[ctx.dataIndex]} đơn` }, backgroundColor: 'rgba(13,16,37,0.95)', bodyColor: '#e8eaff', borderColor: 'rgba(99,115,255,0.2)', borderWidth: 1, padding: 12, cornerRadius: 8 } },
      scales: { x: { grid: { color: 'rgba(99,115,255,0.06)' }, ticks: { color: '#5a5e7e', font: { size: 10 }, callback: v => formatSAR(v) } }, y: { grid: { display: false }, ticks: { color: '#8b8fb0', font: { size: 11 } } } },
    },
  });
}

function renderOrdersTable() {
  const tbody = document.getElementById('posOrdersBody');
  if (!tbody) return;

  // All filtering is now handled server-side via getAllOrders
  const filteredOrders = currentOrders;

  if (filteredOrders.length === 0) { tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:48px;color:var(--text-muted);">📭 Không có đơn hàng</td></tr>`; return; }
  tbody.innerHTML = filteredOrders.map(order => {
    const cfg = getStatusConfig(order.status);
    const date = order.createdAt ? formatDate(order.createdAt) : '';
    const name = order.customer?.name || 'N/A';
    const phone = order.customer?.phone || '';
    const province = order.shippingAddress?.province || '';
    const page = order.page?.name || '-';
    const items = order.items?.length > 0
      ? order.items.map(i => `<div class="order-product">${i.name||'SP'} <span class="order-qty">×${i.quantity}</span></div>`).join('')
      : `<span style="color:var(--text-muted);">${order.itemsCount} SP</span>`;
    return `<tr>
      <td><span class="order-code">#${order.code}</span></td>
      <td><div class="customer-cell"><div class="customer-name">${name}</div>${phone?`<div class="customer-phone">${phone}</div>`:''}</div></td>
      <td><div class="products-cell">${items}</div></td>
      <td style="text-align:right;"><span class="order-cod">${formatSAR(order.cod)}</span></td>
      <td><span class="status-pill" style="background:${cfg.color}20;color:${cfg.color};border:1px solid ${cfg.color}30;">${cfg.icon} ${cfg.label}</span></td>
      <td><div class="fb-page-cell"><svg viewBox="0 0 24 24" fill="#1877f2" style="width:14px;height:14px;flex-shrink:0;"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg><span class="fb-page-name">${page}</span></div></td>
      <td><span style="color:var(--text-secondary);font-size:var(--font-size-xs);">${order.marketer || '-'}</span></td>
      <td><span class="province-badge">${province||'-'}</span></td>
      <td><span class="order-date">${date}</span></td>
    </tr>`;
  }).join('');
  const pi = document.getElementById('posPageInfo'); if (pi) pi.textContent = `Trang ${currentPage}/${totalPages.toLocaleString()}`;
  const ec = document.getElementById('posEntryCount');
  if (ec) ec.textContent = `(${totalEntries.toLocaleString()} đơn)`;
  document.getElementById('posPrevPage').disabled = currentPage <= 1;
  document.getElementById('posNextPage').disabled = currentPage >= totalPages;
}

// ═══════════════════════════════════════
// PRODUCTS TAB
// ═══════════════════════════════════════
async function loadProducts(shopId, page = 1) {
  const tbody = document.getElementById('prodTableBody');
  if (tbody) tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:48px;color:var(--text-muted);"><div class="loading-spinner"></div><div style="margin-top:12px;">Đang tải sản phẩm...</div></td></tr>`;

  try {
    const data = await fetchAPI(`/api/pos/shops/${shopId}/products?page=${page}&pageSize=30`);
    if (data.success) {
      currentProducts = data.products;
      prodPage = data.pagination.page;
      prodTotalPages = data.pagination.totalPages;
      prodTotalEntries = data.pagination.totalEntries;
      renderProductKPIs();
      renderProductsTable();
    }
  } catch (err) {
    console.error('Failed to load products:', err);
    if (tbody) tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:48px;color:var(--accent-rose);">⚠️ Không thể tải sản phẩm</td></tr>`;
  }
}

function renderProductKPIs() {
  const el = id => document.getElementById(id);
  el('prodTotalProducts').textContent = prodTotalEntries.toLocaleString();
  const totalStock = currentProducts.reduce((s, p) => s + p.totalRemaining, 0);
  const totalCanSell = currentProducts.reduce((s, p) => s + p.totalCanSell, 0);
  const lowStock = currentProducts.filter(p => p.totalRemaining > 0 && p.totalRemaining < 10).length;
  el('prodTotalStock').textContent = totalStock.toLocaleString();
  el('prodCanSell').textContent = totalCanSell.toLocaleString();
  el('prodLowStock').textContent = lowStock.toLocaleString();
}

function renderProductsTable() {
  const tbody = document.getElementById('prodTableBody');
  if (!tbody) return;
  if (currentProducts.length === 0) { tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:48px;color:var(--text-muted);">📭 Không có sản phẩm</td></tr>`; return; }

  tbody.innerHTML = currentProducts.map(p => {
    const stockClass = p.totalRemaining <= 0 ? 'stock-out' : p.totalRemaining < 10 ? 'stock-low' : 'stock-ok';
    const stockLabel = p.totalRemaining <= 0 ? 'Hết hàng' : p.totalRemaining < 10 ? 'Sắp hết' : 'Còn hàng';
    const stockColor = p.totalRemaining <= 0 ? '#ef4444' : p.totalRemaining < 10 ? '#f59e0b' : '#22c55e';
    const imgHtml = p.image
      ? `<img src="${p.image}" alt="" style="width:40px;height:40px;border-radius:6px;object-fit:cover;">`
      : `<div style="width:40px;height:40px;border-radius:6px;background:var(--bg-input);display:flex;align-items:center;justify-content:center;font-size:18px;">📦</div>`;
    return `<tr>
      <td>${imgHtml}</td>
      <td><span style="font-size:var(--font-size-xs);color:var(--text-muted);">${p.sku}</span></td>
      <td><div style="font-weight:600;color:var(--text-heading);font-size:var(--font-size-sm);max-width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name}</div></td>
      <td><span class="province-badge">${p.category || '-'}</span></td>
      <td style="text-align:right;"><span style="font-weight:700;color:var(--text-heading);font-size:var(--font-size-sm);">${p.totalRemaining.toLocaleString()}</span></td>
      <td style="text-align:right;"><span style="font-weight:600;color:var(--accent-emerald);">${p.totalCanSell.toLocaleString()}</span></td>
      <td style="text-align:right;"><span style="color:var(--text-secondary);">${p.retailPrice ? formatSAR(p.retailPrice) : '-'}</span></td>
      <td><span class="status-pill" style="background:${stockColor}20;color:${stockColor};border:1px solid ${stockColor}30;">${stockLabel}</span></td>
    </tr>`;
  }).join('');

  const pi = document.getElementById('prodPageInfo'); if (pi) pi.textContent = `Trang ${prodPage}/${prodTotalPages} · ${prodTotalEntries} sản phẩm`;
  const ec = document.getElementById('prodEntryCount'); if (ec) ec.textContent = `(${prodTotalEntries} sản phẩm)`;
  document.getElementById('prodPrevPage').disabled = prodPage <= 1;
  document.getElementById('prodNextPage').disabled = prodPage >= prodTotalPages;
}

// ═══════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════
function exportOrdersCSV() {
  if (!currentOrders.length) return;
  const headers = ['Mã đơn','Khách hàng','SĐT','Sản phẩm','Số lượng','COD','Trạng thái','Facebook Page','Khu vực','Ngày tạo'];
  const rows = currentOrders.map(o => [o.code, o.customer?.name||'', o.customer?.phone||'', (o.items||[]).map(i=>i.name).join('; '), o.itemsCount, o.cod, getStatusConfig(o.status).label, o.page?.name||'', o.shippingAddress?.province||'', o.createdAt?new Date(o.createdAt).toLocaleString('vi-VN'):'']);
  downloadCSV([headers,...rows], `POS_Orders_${toDateStr(new Date())}.csv`);
}

function exportProductsCSV() {
  if (!currentProducts.length) return;
  const headers = ['Mã SP','Tên sản phẩm','Danh mục','Tồn kho','Có thể bán','Giá bán'];
  const rows = currentProducts.map(p => [p.sku, p.name, p.category, p.totalRemaining, p.totalCanSell, p.retailPrice]);
  downloadCSV([headers,...rows], `POS_Products_${toDateStr(new Date())}.csv`);
}

function downloadCSV(data, filename) {
  const csv = '\uFEFF' + data.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

// ── Helpers ──
function formatSAR(amount) {
  if (!amount && amount !== 0) return '-';
  return new Intl.NumberFormat('en-SA', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount) + ' ﷼';
}

function formatDate(isoString) {
  const d = new Date(isoString); const now = new Date(); const diff = now - d;
  if (diff < 86400000) { const h = Math.floor(diff/3600000); return h < 1 ? `${Math.floor(diff/60000)} phút trước` : `${h} giờ trước`; }
  if (diff < 604800000) return `${Math.floor(diff/86400000)} ngày trước`;
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function toDateStr(date) { return date.toISOString().split('T')[0]; }
