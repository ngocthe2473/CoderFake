// ========================================
// Campaign Care – Real Facebook Marketing API Data
// ========================================

import { campaigns as demoCampaigns } from '../data/demo-data.js';

let activeStatusFilter = 'all';
let searchQuery = '';
let campaignData = [];
let isLoading = true;
let apiError = null;
let currentDatePreset = 'last_7d';

// ── Helpers ──
function getCountryFlag(country) {
  const flags = {
    'SAUDI': '🇸🇦', 'UAE': '🇦🇪', 'OMAN': '🇴🇲',
    'KUWAIT': '🇰🇼', 'QATAR': '🇶🇦', 'BAHRAIN': '🇧🇭',
    'TAIWAN': '🇹🇼', 'JAPAN': '🇯🇵',
  };
  return flags[country] || '🌍';
}

function fmtVND(n) {
  if (n === 0 || n === null || n === undefined) return '—';
  return Math.round(n).toLocaleString('vi-VN') + ' ₫';
}

function fmtVNDShort(n) {
  if (!n || n === 0) return '0 ₫';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M ₫';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K ₫';
  return Math.round(n).toLocaleString('vi-VN') + ' ₫';
}

function fmtNum(n) {
  if (!n || n === 0) return '—';
  return Number(n).toLocaleString('vi-VN');
}

function getDeliveryInfo(status) {
  switch (status) {
    case 'active': return { cls: 'cc-status-active', icon: '●', label: 'Đang hoạt động' };
    case 'preparing': return { cls: 'cc-status-preparing', icon: '○', label: 'Đang chuẩn bị' };
    case 'paused': return { cls: 'cc-status-paused', icon: '⏸', label: 'Đã tạm dừng' };
    case 'killed': return { cls: 'cc-status-killed', icon: '⊘', label: 'Đã tắt' };
    default: return { cls: 'cc-status-preparing', icon: '○', label: status };
  }
}

// ── Fetch real data from API ──
async function fetchCampaignData(datePreset = 'last_7d') {
  try {
    isLoading = true;
    apiError = null;
    const res = await fetch(`/api/campaigns?date_preset=${datePreset}`);
    const data = await res.json();

    if (data.success && data.campaigns) {
      campaignData = data.campaigns;
      currentDatePreset = datePreset;
      console.log(`✅ Loaded ${data.totalCampaigns} campaigns, ${data.totalWithInsights} with insights`);
    } else {
      throw new Error(data.error || 'Failed to load campaigns');
    }
  } catch (err) {
    console.error('❌ Campaign fetch error:', err);
    apiError = err.message;
    // Fallback to demo data
    campaignData = demoCampaigns.map(c => ({
      ...c,
      country: c.name.split('/')[0]?.toUpperCase() || '',
      marketer: c.name.split('/')[1] || '',
      product: c.name.split('/')[2] || '',
      spend: c.totalSpend || 0,
    }));
  } finally {
    isLoading = false;
  }
}

// ── Main Render ──
export function renderCampaignCare(shopId = 'all') {
  // Return loading state initially, then re-render when data arrives
  if (campaignData.length === 0 && !apiError) {
    // Trigger async fetch
    fetchCampaignData().then(() => {
      const container = document.getElementById('mainContent');
      if (container) {
        container.innerHTML = renderCampaignCareContent(shopId);
        initCampaignCareEvents(shopId);
      }
    });
    return renderLoadingState();
  }

  return renderCampaignCareContent(shopId);
}

function renderLoadingState() {
  return `
    <div class="animate-in" id="campCarePage">
      <div style="display: flex; align-items: center; justify-content: center; height: 60vh; flex-direction: column; gap: 16px;">
        <div class="spy-spinner"></div>
        <div style="color: var(--text-secondary); font-size: 0.95rem;">Đang tải dữ liệu campaigns từ Facebook...</div>
        <div style="color: var(--text-muted); font-size: 0.8rem;">Kéo data từ 5 ad accounts</div>
      </div>
    </div>
  `;
}

function renderCampaignCareContent(shopId) {
  let filtered = [...campaignData];
  
  // Filter by shop/country if not 'all'
  if (shopId && shopId !== 'all') {
    const shopMap = {
      'saudi': 'SAUDI', 'uae': 'UAE', 'oman': 'OMAN',
      'kuwait': 'KUWAIT', 'qatar': 'QATAR',
    };
    const target = shopMap[shopId];
    if (target) {
      filtered = filtered.filter(c => (c.country || '').toUpperCase() === target);
    }
  }

  const activeCount = filtered.filter(c => c.status === 'active').length;
  const pausedCount = filtered.filter(c => c.status === 'paused').length;
  const preparingCount = filtered.filter(c => c.status === 'preparing').length;

  const totalSpend = filtered.reduce((s, c) => s + (c.spend || 0), 0);
  const totalMessages = filtered.reduce((s, c) => s + (c.messages || 0), 0);
  const totalComments = filtered.reduce((s, c) => s + (c.comments || 0), 0);
  const totalPurchases = filtered.reduce((s, c) => s + (c.purchases || 0), 0);
  const activeCamps = filtered.filter(c => c.status === 'active');
  const avgCPM = activeCamps.length > 0
    ? activeCamps.filter(c => c.cpm > 0).reduce((s, c) => s + c.cpm, 0) / (activeCamps.filter(c => c.cpm > 0).length || 1)
    : 0;
  const avgCostPerMsg = totalMessages > 0
    ? activeCamps.filter(c => c.costPerMessage > 0).reduce((s, c) => s + c.costPerMessage, 0) / (activeCamps.filter(c => c.costPerMessage > 0).length || 1)
    : 0;

  const dateLabels = { 'today': 'Hôm nay', 'yesterday': 'Hôm qua', 'last_3d': '3 ngày', 'last_7d': '7 ngày', 'last_14d': '14 ngày', 'last_30d': '30 ngày', 'this_month': 'Tháng này' };

  return `
    <div class="animate-in" id="campCarePage">
      
      ${apiError ? `
        <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 12px; padding: 12px 16px; margin-bottom: 16px; color: #fca5a5; font-size: 0.85rem;">
          ⚠️ Lỗi kết nối API: ${apiError} — Đang dùng dữ liệu demo
        </div>
      ` : ''}

      <!-- ══ KPI Summary Row ══ -->
      <div class="cc-kpi-row">
        <div class="cc-kpi-card">
          <div class="cc-kpi-icon" style="background: rgba(99, 102, 241, 0.15); color: #818cf8;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          </div>
          <div class="cc-kpi-body">
            <div class="cc-kpi-value">${filtered.length}</div>
            <div class="cc-kpi-label">Tổng chiến dịch</div>
          </div>
        </div>
        <div class="cc-kpi-card">
          <div class="cc-kpi-icon" style="background: rgba(16, 185, 129, 0.15); color: #34d399;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div class="cc-kpi-body">
            <div class="cc-kpi-value" style="color: var(--accent-emerald);">${activeCount}</div>
            <div class="cc-kpi-label">Đang hoạt động</div>
          </div>
        </div>
        <div class="cc-kpi-card">
          <div class="cc-kpi-icon" style="background: rgba(251, 146, 60, 0.15); color: #fb923c;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div class="cc-kpi-body">
            <div class="cc-kpi-value">${fmtVNDShort(totalSpend)}</div>
            <div class="cc-kpi-label">Tổng chi tiêu</div>
          </div>
        </div>
        <div class="cc-kpi-card">
          <div class="cc-kpi-icon" style="background: rgba(34, 211, 238, 0.15); color: #22d3ee;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div class="cc-kpi-body">
            <div class="cc-kpi-value" style="color: var(--accent-cyan);">${fmtNum(totalMessages)}</div>
            <div class="cc-kpi-label">Lượt tin nhắn</div>
          </div>
        </div>
        <div class="cc-kpi-card">
          <div class="cc-kpi-icon" style="background: rgba(167, 139, 250, 0.15); color: #a78bfa;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
          </div>
          <div class="cc-kpi-body">
            <div class="cc-kpi-value">${fmtVNDShort(Math.round(avgCPM))}</div>
            <div class="cc-kpi-label">CPM trung bình</div>
          </div>
        </div>
        <div class="cc-kpi-card">
          <div class="cc-kpi-icon" style="background: rgba(52, 211, 153, 0.15); color: #34d399;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          </div>
          <div class="cc-kpi-body">
            <div class="cc-kpi-value" style="color: var(--accent-emerald);">${fmtNum(totalPurchases)}</div>
            <div class="cc-kpi-label">Đơn mua</div>
          </div>
        </div>
      </div>

      <!-- ══ Date Range + Refresh Bar ══ -->
      <div class="cc-level-bar">
        <div class="cc-level-tabs" id="ccDateTabs">
          ${Object.entries(dateLabels).map(([key, label]) => `
            <button class="cc-level-tab ${key === currentDatePreset ? 'active' : ''}" data-date="${key}">${label}</button>
          `).join('')}
        </div>
        <div class="cc-level-right">
          <button class="cc-action-btn" id="ccRefreshBtn" title="Refresh data">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
            Refresh
          </button>
          <span class="cc-date-chip">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            ${new Date().toLocaleDateString('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>

      <!-- ══ Action + Filter Bar ══ -->
      <div class="cc-action-bar">
        <div class="cc-action-left">
          <div class="cc-status-tabs" id="campStatusTabs">
            <button class="cc-status-tab active" data-filter="all">
              Tất cả <span class="cc-tab-count">${filtered.length}</span>
            </button>
            <button class="cc-status-tab" data-filter="active">
              <span class="cc-dot-sm cc-dot-active"></span> Đang hoạt động <span class="cc-tab-count">${activeCount}</span>
            </button>
            <button class="cc-status-tab" data-filter="paused">
              <span class="cc-dot-sm cc-dot-preparing"></span> Đã tạm dừng <span class="cc-tab-count">${pausedCount}</span>
            </button>
            ${preparingCount > 0 ? `
            <button class="cc-status-tab" data-filter="preparing">
              <span class="cc-dot-sm cc-dot-preparing"></span> Đang chuẩn bị <span class="cc-tab-count">${preparingCount}</span>
            </button>` : ''}
          </div>
        </div>
        <div class="cc-action-right">
          <div class="cc-search-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="ccSearchInput" placeholder="Tìm theo tên, sản phẩm, marketer..." />
          </div>
        </div>
      </div>

      <!-- ══ Campaign Table ══ -->
      <div class="cc-table-wrap">
        <div class="cc-table-scroll">
          <table class="cc-table">
            <thead>
              <tr>
                <th class="cc-th-sticky cc-th-check"><input type="checkbox" id="ccCheckAll" /></th>
                <th class="cc-th-sticky cc-th-name">Chiến dịch ↕</th>
                <th>Phân phối ↑</th>
                <th>Ngân sách</th>
                <th class="cc-th-num">Số tiền đã chi ↕</th>
                <th class="cc-th-num">Chi phí / tin nhắn</th>
                <th class="cc-th-num">Lượt tin nhắn ↕</th>
                <th class="cc-th-num">Bình luận</th>
                <th class="cc-th-num">CPM</th>
                <th class="cc-th-num">Đơn mua</th>
              </tr>
            </thead>
            <tbody id="campTableBody">
              ${filtered.map(c => renderRow(c)).join('')}
            </tbody>
            <tfoot>
              <tr class="cc-tfoot-row">
                <td></td>
                <td class="cc-tfoot-label">Kết quả từ <strong>${filtered.length}</strong> chiến dịch</td>
                <td></td>
                <td></td>
                <td class="cc-th-num"><strong>${fmtVND(totalSpend)}</strong><br><span class="cc-tfoot-sub">Tổng chi tiêu</span></td>
                <td class="cc-th-num"><strong>${totalMessages > 0 ? fmtVND(Math.round(avgCostPerMsg)) : '—'}</strong><br><span class="cc-tfoot-sub">Trên mỗi hành động</span></td>
                <td class="cc-th-num"><strong>${fmtNum(totalMessages)}</strong><br><span class="cc-tfoot-sub">Tổng</span></td>
                <td class="cc-th-num"><strong>${fmtNum(totalComments)}</strong><br><span class="cc-tfoot-sub">Tổng</span></td>
                <td class="cc-th-num"><strong>${avgCPM > 0 ? fmtVND(Math.round(avgCPM)) : '—'}</strong><br><span class="cc-tfoot-sub">Trên mỗi 1.000 lần</span></td>
                <td class="cc-th-num"><strong>${fmtNum(totalPurchases)}</strong><br><span class="cc-tfoot-sub">Tổng</span></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  `;
}

// ── Row Renderer ──
function renderRow(c) {
  const delivery = getDeliveryInfo(c.status);
  const country = c.country || '';
  const flag = getCountryFlag(country);

  // Color coding for metrics
  let cpmStyle = '';
  if (c.cpm > 0) {
    cpmStyle = c.cpm > 80000 ? 'color: var(--accent-rose);' : c.cpm > 50000 ? 'color: var(--accent-amber);' : 'color: var(--accent-emerald);';
  }

  let costMsgStyle = '';
  if (c.costPerMessage > 0) {
    costMsgStyle = c.costPerMessage > 20000 ? 'color: var(--accent-rose);' : c.costPerMessage > 10000 ? 'color: var(--accent-amber);' : 'color: var(--accent-emerald);';
  }

  // Budget display
  const budgetText = c.dailyBudget > 0 ? fmtVNDShort(c.dailyBudget / 100) + '/ngày'
    : c.lifetimeBudget > 0 ? fmtVNDShort(c.lifetimeBudget / 100) + ' tổng'
    : 'Sử dụng ngân s...';

  // Tags
  const marketer = c.marketer || '';
  const product = c.product || '';

  return `
    <tr class="cc-row" data-status="${c.status}" data-id="${c.id}">
      <td class="cc-td-check"><input type="checkbox" class="cc-row-check" /></td>
      <td class="cc-td-name">
        <div class="cc-camp-info">
          <span class="cc-flag">${flag}</span>
          <div class="cc-camp-details">
            <div class="cc-camp-label" title="${c.name}">${c.name}</div>
            <div class="cc-camp-tags">
              <span class="cc-tag cc-tag-country">${country}</span>
              ${marketer ? `<span class="cc-tag cc-tag-product">${marketer}</span>` : ''}
              ${product ? `<span class="cc-tag cc-tag-extra">${product}</span>` : ''}
            </div>
          </div>
        </div>
      </td>
      <td class="cc-td-delivery">
        <span class="cc-delivery-badge ${delivery.cls}">
          <span class="cc-delivery-dot">${delivery.icon}</span>
          ${delivery.label}
        </span>
      </td>
      <td class="cc-td-budget">
        <span class="cc-budget-text">${budgetText}</span>
      </td>
      <td class="cc-th-num">
        <span class="cc-spend-val">${c.spend > 0 ? fmtVND(c.spend) : '—'}</span>
      </td>
      <td class="cc-th-num" style="${costMsgStyle} font-weight: 600;">
        ${c.costPerMessage > 0 ? fmtVND(c.costPerMessage) : '—'}
      </td>
      <td class="cc-th-num">
        <strong>${c.messages > 0 ? fmtNum(c.messages) : '—'}</strong>
      </td>
      <td class="cc-th-num">
        ${c.comments > 0 ? fmtNum(c.comments) : '—'}
      </td>
      <td class="cc-th-num" style="${cpmStyle}">
        ${c.cpm > 0 ? fmtVND(Math.round(c.cpm)) : '—'}
      </td>
      <td class="cc-th-num" style="${c.purchases > 0 ? 'color: var(--accent-emerald); font-weight: 600;' : ''}">
        ${c.purchases > 0 ? fmtNum(c.purchases) : '—'}
      </td>
    </tr>
  `;
}

// ── Events ──
export function initCampaignCareEvents(shopId) {
  // Status filter tabs
  const tabs = document.querySelectorAll('#campStatusTabs .cc-status-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeStatusFilter = tab.dataset.filter;
      filterRows();
    });
  });

  // Date range tabs
  const dateTabs = document.querySelectorAll('#ccDateTabs .cc-level-tab');
  dateTabs.forEach(tab => {
    tab.addEventListener('click', async () => {
      dateTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const datePreset = tab.dataset.date;
      
      // Show loading
      const tbody = document.getElementById('campTableBody');
      if (tbody) tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; padding: 40px; color: var(--text-muted);"><div class="spy-spinner" style="margin: 0 auto 12px;"></div>Đang tải dữ liệu...</td></tr>';

      await fetchCampaignData(datePreset);
      const container = document.getElementById('mainContent');
      if (container) {
        container.innerHTML = renderCampaignCareContent(shopId || 'all');
        initCampaignCareEvents(shopId);
      }
    });
  });

  // Refresh button
  const refreshBtn = document.getElementById('ccRefreshBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
      refreshBtn.disabled = true;
      refreshBtn.innerHTML = '<div class="spy-spinner" style="width: 14px; height: 14px;"></div> Đang tải...';

      try {
        await fetch('/api/campaigns/refresh', { method: 'POST' });
        await fetchCampaignData(currentDatePreset);
        const container = document.getElementById('mainContent');
        if (container) {
          container.innerHTML = renderCampaignCareContent(shopId || 'all');
          initCampaignCareEvents(shopId);
        }
      } catch (err) {
        console.error('Refresh error:', err);
      }
    });
  }

  // Search
  const searchInput = document.getElementById('ccSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase();
      filterRows();
    });
  }

  // Check all
  const checkAll = document.getElementById('ccCheckAll');
  if (checkAll) {
    checkAll.addEventListener('change', () => {
      const checks = document.querySelectorAll('.cc-row-check');
      checks.forEach(ch => { ch.checked = checkAll.checked; });
    });
  }
}

function filterRows() {
  const rows = document.querySelectorAll('#campTableBody .cc-row');
  rows.forEach(row => {
    const status = row.dataset.status;
    const name = row.querySelector('.cc-camp-label')?.textContent?.toLowerCase() || '';
    const tags = row.querySelector('.cc-camp-tags')?.textContent?.toLowerCase() || '';
    
    let statusMatch = activeStatusFilter === 'all' || status === activeStatusFilter;
    let searchMatch = !searchQuery || name.includes(searchQuery) || tags.includes(searchQuery);

    row.style.display = (statusMatch && searchMatch) ? '' : 'none';
  });
}
