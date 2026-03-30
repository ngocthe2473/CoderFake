// ========================================
// Spy Ads Center – Professional System (4 Tabs)
// ========================================
import { spiedAds as demoAds, spyKeywords, scoringCriteria, productMatrix } from '../data/demo-data.js';

const API_BASE = 'http://localhost:3001/api/spy-ads';

// ── State ──
let currentAds = [...demoAds];
let activeTab = 'search';
let activeCategory = '';
let searchQuery = '';
let sortBy = 'daysRunning';
let apiMode = false;
let apiCountry = 'PH';
let isLoading = false;
let pagingCursor = null;
let watchlist = JSON.parse(localStorage.getItem('spyWatchlist') || '[]');
let scoredProducts = JSON.parse(localStorage.getItem('spyScoredProducts') || '[]');

// ── Toast System ──
function showToast(msg, type = 'info') {
  let c = document.getElementById('spyToastContainer');
  if (!c) { c = document.createElement('div'); c.id = 'spyToastContainer'; c.className = 'spy-toast-container'; document.body.appendChild(c); }
  const icons = { success: '✅', info: 'ℹ️', warning: '⚠️' };
  const t = document.createElement('div');
  t.className = `spy-toast spy-toast-${type}`;
  t.innerHTML = `<span class="spy-toast-icon">${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => { t.classList.add('removing'); setTimeout(() => t.remove(), 300); }, 2500);
}

// ── Helpers ──
function fmtK(n) { if (!n) return '0'; if (n >= 1e6) return (n/1e6).toFixed(1)+'M'; if (n >= 1e3) return (n/1e3).toFixed(1)+'K'; return n.toString(); }
function getDaysBadge(d) {
  if (d >= 365) return { cls: 'spy-badge-legendary', icon: '👑', label: 'Legendary' };
  if (d >= 60) return { cls: 'spy-badge-winning', icon: '🏆', label: 'Winning' };
  if (d >= 30) return { cls: 'spy-badge-hot', icon: '🔥', label: 'Hot' };
  if (d >= 7) return { cls: 'spy-badge-testing', icon: '🧪', label: 'Testing' };
  return { cls: 'spy-badge-new', icon: '🆕', label: 'New' };
}
function getCountryFlag(c) {
  const m = { Philippines:'🇵🇭','Saudi Arabia':'🇸🇦',UAE:'🇦🇪',Oman:'🇴🇲',Kuwait:'🇰🇼',Qatar:'🇶🇦',Bahrain:'🇧🇭',Vietnam:'🇻🇳',Thailand:'🇹🇭' };
  return m[c] || '🌍';
}
function getPlatformIcons(p) {
  const ic = { fb:'<span class="spy-plat" title="Facebook"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></span>',
    ig:'<span class="spy-plat" title="Instagram"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg></span>',
    messenger:'<span class="spy-plat" title="Messenger">💬</span>', an:'<span class="spy-plat" title="Audience Network">🌐</span>' };
  return (p||[]).map(x => ic[x]||'').join('');
}
function getStatusBadge(s) {
  const m = { winning:{cls:'spy-st-winning',l:'🏆 Winning'}, researching:{cls:'spy-st-research',l:'🔍 Nghiên cứu'}, tested:{cls:'spy-st-tested',l:'🧪 Đã test'}, new:{cls:'spy-st-new',l:'🆕 Mới'}, loser:{cls:'spy-st-loser',l:'❌ Loser'} };
  const x = m[s]||m.new;
  return `<span class="spy-status-badge ${x.cls}">${x.l}</span>`;
}
function calcWinScore(ad) {
  let s = 0;
  if (ad.daysRunning >= 60) s += 3; else if (ad.daysRunning >= 30) s += 1;
  if (ad.versions) s += 2;
  const eng = (ad.likes||0) + (ad.comments||0) + (ad.shares||0);
  if (eng >= 50000) s += 2; else if (eng >= 10000) s += 1;
  const similar = currentAds.filter(a => a.id !== ad.id && a.pageName !== ad.pageName && a.category === ad.category).length;
  if (similar >= 3) s += 2;
  return Math.min(s, 10);
}
function scoreGaugeSVG(score) {
  const r = 22, c = 2 * Math.PI * r, off = c - (score / 10) * c;
  const col = score >= 7 ? '#22c55e' : score >= 4 ? '#f59e0b' : '#ef4444';
  return `<div class="spy-score-gauge"><span class="spy-score-gauge-val">${score}</span><svg width="52" height="52" viewBox="0 0 52 52"><circle class="gauge-bg" cx="26" cy="26" r="${r}"/><circle class="gauge-fill" cx="26" cy="26" r="${r}" stroke="${col}" stroke-dasharray="${c}" stroke-dashoffset="${off}"/></svg></div>`;
}
function engBarsHTML(ad) {
  const l = ad.likes||0, cm = ad.comments||0, sh = ad.shares||0, t = l+cm+sh;
  if (!t) return '';
  const lp = (l/t*100).toFixed(1), cp = (cm/t*100).toFixed(1), sp = (sh/t*100).toFixed(1);
  return `<div class="spy-eng-bars"><div class="spy-eng-bar spy-eng-likes" style="width:${lp}%"></div><div class="spy-eng-bar spy-eng-comments" style="width:${cp}%"></div><div class="spy-eng-bar spy-eng-shares" style="width:${sp}%"></div></div>
  <div class="spy-eng-legend"><span><span class="spy-eng-dot" style="background:#fb7185"></span>❤️${fmtK(l)}</span><span><span class="spy-eng-dot" style="background:#818cf8"></span>💬${fmtK(cm)}</span><span><span class="spy-eng-dot" style="background:#34d399"></span>🔀${fmtK(sh)}</span></div>`;
}
function exportCSV(data, filename) {
  if (!data.length) { showToast('Không có dữ liệu để xuất', 'warning'); return; }
  const keys = Object.keys(data[0]);
  const csv = [keys.join(','), ...data.map(r => keys.map(k => `"${String(r[k]||'').replace(/"/g,'""')}"`).join(','))].join('\n');
  const blob = new Blob(['\uFEFF'+csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  showToast(`Đã xuất ${data.length} dòng → ${filename}`, 'success');
}

// ── Creative Preview Helper ──
function renderCreativePreview(ad, isModal = false) {
  const snapshotUrl = ad.adSnapshotUrl || `https://www.facebook.com/ads/library/?id=${ad.libraryId}`;
  const minH = isModal ? 'min-height:200px' : 'min-height:220px';
  const pageImg = ad.pageProfilePic;
  const formatIcon = ad.adFormat === 'video' ? '🎬' : ad.adFormat === 'carousel' ? '🎠' : '📷';

  // If we have a page profile picture, show it as card thumbnail with clickable overlay
  if (pageImg) {
    const proxyImg = `http://localhost:3001/api/spy-ads/proxy-media?url=${encodeURIComponent(pageImg)}`;
    return `<a class="fbl-creative-media" href="${snapshotUrl}" target="_blank" rel="noopener" style="${minH}">
      <img src="${proxyImg}" alt="${ad.pageName}" loading="lazy"
        onerror="this.src=''; this.parentElement.className='fbl-creative-fallback'; this.parentElement.innerHTML='<span class=\\'fbl-creative-icon\\'>${ad.thumbnail||'📢'}</span><span class=\\'fbl-creative-label-text\\'>Xem creative trên Facebook</span>'" />
      <div class="fbl-creative-overlay">
        <span class="fbl-creative-cta">👆 Xem quảng cáo gốc</span>
      </div>
      <span class="fbl-creative-badge">${formatIcon} ${ad.adFormat||'Ad'}</span>
    </a>`;
  }

  // Fallback: gradient + emoji
  return `<a class="fbl-creative-fallback" href="${snapshotUrl}" target="_blank" rel="noopener" style="${minH}">
    <span class="fbl-creative-icon">${ad.thumbnail||'📢'}</span>
    <span class="fbl-creative-label-text">Xem creative trên Facebook</span>
  </a>`;
}

// ── Lightbox (full-size creative viewer) ──
window.__openLightbox = function(url, type) {
  let existing = document.getElementById('spyLightbox');
  if (existing) existing.remove();

  const proxied = `http://localhost:3001/api/spy-ads/proxy-media?url=${encodeURIComponent(url)}`;
  const media = type === 'video'
    ? `<video src="${proxied}" controls autoplay style="max-width:90vw;max-height:85vh;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,0.5)"></video>`
    : `<img src="${proxied}" style="max-width:90vw;max-height:85vh;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,0.5);object-fit:contain" />`;

  const lb = document.createElement('div');
  lb.id = 'spyLightbox';
  lb.className = 'spy-lightbox';
  lb.innerHTML = `<div class="spy-lightbox-close" onclick="this.parentElement.remove()">✕</div>${media}`;
  lb.addEventListener('click', e => { if (e.target === lb) lb.remove(); });
  document.body.appendChild(lb);
};

// ── PDF/Report Export ──
function exportSpyReport() {
  const ads = [...currentAds].sort((a,b) => calcWinScore(b) - calcWinScore(a)).slice(0, 30);
  const wc = ads.filter(a => a.daysRunning >= 60).length;
  const te = ads.reduce((s,a) => s+(a.likes||0)+(a.comments||0)+(a.shares||0), 0);
  const date = new Date().toLocaleDateString('vi-VN', {day:'2-digit',month:'2-digit',year:'numeric'});

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Spy Ads Report - ${date}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Inter',Segoe UI,sans-serif; background:#fff; color:#1a1a2e; padding:40px; font-size:12px; }
  h1 { font-size:22px; color:#1a1a2e; margin-bottom:4px; }
  .subtitle { color:#666; font-size:12px; margin-bottom:24px; }
  .kpis { display:flex; gap:16px; margin-bottom:24px; }
  .kpi { flex:1; padding:14px; border:1px solid #e2e8f0; border-radius:10px; text-align:center; }
  .kpi-val { font-size:20px; font-weight:800; color:#4f46e5; }
  .kpi-lbl { font-size:10px; color:#888; margin-top:4px; }
  table { width:100%; border-collapse:collapse; margin-top:16px; }
  th { background:#f8fafc; padding:8px 10px; text-align:left; font-size:10px; color:#64748b; border-bottom:2px solid #e2e8f0; text-transform:uppercase; }
  td { padding:8px 10px; border-bottom:1px solid #f1f5f9; font-size:11px; }
  tr:hover td { background:#fafbff; }
  .win { color:#16a34a; font-weight:700; }
  .tag { display:inline-block; padding:2px 6px; border-radius:10px; font-size:9px; font-weight:600; }
  .tag-w { background:#dcfce7; color:#16a34a; }
  .tag-h { background:#fef3c7; color:#d97706; }
  .tag-n { background:#e0e7ff; color:#4f46e5; }
  .footer { margin-top:24px; text-align:center; color:#94a3b8; font-size:10px; border-top:1px solid #e2e8f0; padding-top:12px; }
  @media print { body { padding:20px; } }
</style></head><body>
<h1>📊 SPY ADS REPORT</h1>
<div class="subtitle">📅 ${date} · ${apiMode ? 'API Mode' : 'Demo Data'} · ${ads.length} ads analyzed</div>
<div class="kpis">
  <div class="kpi"><div class="kpi-val">${ads.length}</div><div class="kpi-lbl">Total Ads</div></div>
  <div class="kpi"><div class="kpi-val">${wc}</div><div class="kpi-lbl">Winning (>60d)</div></div>
  <div class="kpi"><div class="kpi-val">${fmtK(te)}</div><div class="kpi-lbl">Total Engagement</div></div>
  <div class="kpi"><div class="kpi-val">${watchlist.length}</div><div class="kpi-lbl">Watchlist</div></div>
</div>
<table><thead><tr><th>#</th><th>Page</th><th>Category</th><th>Country</th><th>Days</th><th>Score</th><th>Format</th><th>Status</th></tr></thead><tbody>
${ads.map((ad,i) => {
  const ws = calcWinScore(ad); const db = getDaysBadge(ad.daysRunning);
  const tagCls = ws >= 7 ? 'tag-w' : ws >= 4 ? 'tag-h' : 'tag-n';
  return `<tr><td>${i+1}</td><td><strong>${ad.pageName}</strong></td><td>${ad.category}</td><td>${ad.country||'—'}</td><td>${ad.daysRunning}d</td><td><span class="tag ${tagCls}">${ws}/10</span></td><td>${ad.adFormat}</td><td>${db.label}</td></tr>`;
}).join('')}
</tbody></table>
<div class="footer">Generated by MKT Platform Spy Ads Center · ${date}</div>
</body></html>`;

  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  setTimeout(() => w.print(), 500);
  showToast('📄 Đã mở báo cáo để in/xuất PDF', 'success');
}


// ── API ──
async function searchAdsApi(query, country = 'PH', append = false, mediaType = 'ALL', adStatus = 'ACTIVE') {
  if (isLoading) return;
  isLoading = true; updateLoadingState(true);
  try {
    const params = new URLSearchParams({ q: query, country, status: adStatus, mediaType, limit: '25' });
    if (append && pagingCursor) params.set('after', pagingCursor);
    const res = await fetch(`${API_BASE}/search?${params}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'API error');
    currentAds = append ? [...currentAds, ...data.ads] : data.ads;
    pagingCursor = data.paging?.cursors?.after || null;
    showToast(`Tìm thấy ${data.ads.length} ads từ API`, 'success');
    renderTabContent('search');
  } catch (err) {
    const grid = document.getElementById('spyAdGrid');
    if (grid) grid.innerHTML = `<div class="spy-api-error"><span style="font-size:48px">⚠️</span><h3>Lỗi API</h3><p>${err.message}</p><p style="font-size:0.75rem;color:var(--text-muted);margin-top:8px">Cấu hình <code>FB_AD_LIBRARY_TOKEN</code> trong <code>.env</code></p></div>`;
    showToast('Lỗi kết nối API', 'warning');
  } finally { isLoading = false; updateLoadingState(false); }
}
function updateLoadingState(l) {
  const b = document.getElementById('spySearchBtn');
  if (b) { b.disabled = l; b.innerHTML = l ? '<span class="spy-spinner"></span> Đang tìm...' : '🔍 Spy ngay'; }
}

// ════════════════════════════════
//  MAIN RENDER
// ════════════════════════════════
export function renderSpyCenter(shopId = 'all') {
  return `<div class="animate-in" id="spyCenterPage">
    <div class="spy-tabs">
      <button class="spy-tab active" data-tab="search">🔍 Spy Search</button>
      <button class="spy-tab" data-tab="scoring">📊 Product Scoring</button>
      <button class="spy-tab" data-tab="watchlist">👀 Watchlist <span class="spy-tab-count">${watchlist.length}</span></button>
      <button class="spy-tab" data-tab="crossmarket">🌍 Cross-Market</button>
    </div>
    <div id="spyTabContent">${renderSearchTab()}</div>
    <div class="spy-modal-overlay" id="spyModal" style="display:none;">
      <div class="spy-modal"><button class="spy-modal-close" id="spyModalClose">✕</button><div class="spy-modal-body" id="spyModalBody"></div></div>
    </div>
  </div>`;
}

// ════════════════════════════════
//  TAB 1: SPY SEARCH
// ════════════════════════════════
function renderSearchTab() {
  const wc = currentAds.filter(a => a.daysRunning >= 60).length;
  const te = currentAds.reduce((s,a) => s+(a.likes||0)+(a.comments||0)+(a.shares||0), 0);
  return `
    <!-- ═══ SEARCH BAR – FB Ad Library Style ═══ -->
    <div class="spy-search-hero">
      <div class="spy-search-main">
        <div class="spy-search-field">
          <select class="spy-search-country" id="spyCountrySelect">
            <option value="PH">🇵🇭 Philippines</option><option value="SA">🇸🇦 Saudi</option><option value="AE">🇦🇪 UAE</option>
            <option value="OM">🇴🇲 Oman</option><option value="KW">🇰🇼 Kuwait</option><option value="VN">🇻🇳 Vietnam</option>
            <option value="TH">🇹🇭 Thailand</option><option value="US">🇺🇸 USA</option>
          </select>
          <select class="spy-search-media" id="spyMediaType">
            <option value="ALL">📁 Tất cả quảng cáo</option>
            <option value="VIDEO">🎬 Video</option>
            <option value="IMAGE">📷 Hình ảnh</option>
          </select>
          <div class="spy-search-input-wrap">
            <svg class="spy-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" class="spy-search-input-main" id="spyApiQuery" placeholder="Tìm kiếm từ khóa: anti aging, serum, cosmetics..." value="" list="spyKwList" autocomplete="off" />
            <button class="spy-search-clear" id="spySearchClear" title="Xóa">✕</button>
          </div>
          <datalist id="spyKwList">${spyKeywords.map(k=>`<option value="${k.en}">${k.vi} → ${k.en}</option>`).join('')}</datalist>
          <button class="spy-search-submit" id="spySearchBtn">🔍 Tìm kiếm</button>
        </div>
        <div class="spy-search-options">
          <label class="spy-toggle-label spy-toggle-compact"><input type="checkbox" id="spyModeToggle" ${apiMode?'checked':''}><span class="spy-toggle-switch"></span><span>Auto Spy (API)</span></label>
          <span class="spy-api-status" id="spyApiStatus">${apiMode?'🟢 API Mode':'📦 Demo Data'}</span>
          <div class="spy-search-status-bar">
            <span>Trạng thái hoạt động:</span>
            <label class="spy-chip-active"><input type="radio" name="spyAdStatus" value="ACTIVE" checked> Quảng cáo đang hoạt động</label>
            <label class="spy-chip-inactive"><input type="radio" name="spyAdStatus" value="ALL"> Tất cả</label>
          </div>
        </div>
      </div>
    </div>
    <div class="spy-kw-bar">
      <span class="spy-kw-title">🏷️ Từ khóa gợi ý:</span>
      <div class="spy-kw-chips" id="spyKwChips">
        ${spyKeywords.slice(0,10).map(k=>`<button class="spy-kw-chip" data-en="${k.en}" title="🇻🇳${k.vi} | 🇬🇧${k.en} | 🇸🇦${k.ar||''} | 🇹🇭${k.th||''}">${k.vi}</button>`).join('')}
        ${spyKeywords.length > 10 ? `<button class="spy-kw-chip spy-kw-more" id="spyKwMoreBtn">+${spyKeywords.length-10} more</button>` : ''}
      </div>
    </div>
    <div class="spy-kpi-row">
      <div class="spy-kpi-card"><div class="spy-kpi-icon" style="background:rgba(99,102,241,0.15);color:#818cf8"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div><div class="spy-kpi-body"><div class="spy-kpi-value">${currentAds.length}</div><div class="spy-kpi-label">Ads tracked</div></div></div>
      <div class="spy-kpi-card"><div class="spy-kpi-icon" style="background:rgba(34,197,94,0.15);color:#34d399"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg></div><div class="spy-kpi-body"><div class="spy-kpi-value" style="color:var(--accent-emerald)">${wc}</div><div class="spy-kpi-label">Winning (>60d)</div></div></div>
      <div class="spy-kpi-card"><div class="spy-kpi-icon" style="background:rgba(251,146,60,0.15);color:#fb923c"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg></div><div class="spy-kpi-body"><div class="spy-kpi-value">${fmtK(te)}</div><div class="spy-kpi-label">Engagement</div></div></div>
      <div class="spy-kpi-card"><div class="spy-kpi-icon" style="background:rgba(34,211,238,0.15);color:#22d3ee"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/></svg></div><div class="spy-kpi-body"><div class="spy-kpi-value" style="color:var(--accent-cyan)">${watchlist.length}</div><div class="spy-kpi-label">Watchlist</div></div></div>
    </div>
    <div class="spy-filter-bar">
      <div class="spy-filter-left">
        <select class="spy-filter-select" id="spyCategoryFilter"><option value="">Tất cả</option><option value="Cosmetics">💄 Cosmetics</option><option value="Jewelry">💎 Jewelry</option></select>
        <select class="spy-filter-select" id="spySortBy"><option value="daysRunning">📅 Lâu nhất</option><option value="newest">🆕 Mới nhất</option><option value="engagement">🔥 Engagement</option><option value="winScore">🏆 Win Score</option></select>
        <div class="spy-search-box"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" id="spySearchInput" placeholder="Lọc page name, keyword..." /></div>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="spy-results-count" id="spyResultCount">~${currentAds.length} kết quả</span>
        <button class="spy-btn-export" id="spyExportPdf">📄 Xuất PDF</button>
      </div>
    </div>
    <div class="spy-ad-grid" id="spyAdGrid">${currentAds.map(ad => renderAdCard(ad)).join('')}</div>
    ${apiMode && pagingCursor ? '<div class="spy-load-more"><button class="spy-btn-loadmore" id="spyLoadMoreBtn">📥 Tải thêm</button></div>' : ''}`;
}

// ════════════════════════════════
//  TAB 2: PRODUCT SCORING
// ════════════════════════════════
function renderScoringTab() {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--space-md)">
      <div class="spy-section-title" style="margin:0">📐 Ma trận Tính năng × Nhu cầu</div>
    </div>
    <div class="spy-matrix-grid">${productMatrix.map(q => `
      <div class="spy-matrix-cell" style="border-color:${q.color}">
        <div class="spy-matrix-header" style="background:${q.color}22;color:${q.color}"><span class="spy-matrix-label">${q.label}</span><span class="spy-matrix-score">${'⭐'.repeat(q.score)}</span></div>
        <div class="spy-matrix-meta"><span>Tính năng: <strong>${q.feature}</strong></span><span>Nhu cầu: <strong>${q.demand}</strong></span></div>
        <p class="spy-matrix-desc">${q.desc}</p>
      </div>`).join('')}</div>
    <div class="spy-section-title" style="margin-top:24px">🆕 Đánh giá sản phẩm mới</div>
    <div class="spy-score-form">
      <div class="spy-score-row"><input type="text" class="spy-score-input" id="scoreProductName" placeholder="Tên sản phẩm..." /><select class="spy-filter-select" id="scoreQuadrant">${productMatrix.map(q=>`<option value="${q.id}">${q.label} (${q.feature}/${q.demand})</option>`).join('')}</select></div>
      <div class="spy-checklist" id="spyChecklist">${scoringCriteria.map(c => `<label class="spy-check-item"><input type="checkbox" data-criteria="${c.id}" /><span class="spy-check-icon">${c.icon}</span><span class="spy-check-label">${c.label}</span><span class="spy-check-desc">${c.desc}</span></label>`).join('')}</div>
      <div class="spy-score-actions"><div class="spy-score-preview" id="scorePreview">Điểm: <strong>0/10</strong></div><button class="spy-btn-search" id="scoreSaveBtn">💾 Lưu đánh giá</button></div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;margin-bottom:var(--space-md)">
      <div class="spy-section-title" style="margin:0">📋 Sản phẩm đã đánh giá (${scoredProducts.length})</div>
      ${scoredProducts.length ? '<button class="spy-btn-export" id="spyExportScored">📄 Xuất CSV</button>' : ''}
    </div>
    <div class="spy-scored-list" id="spyScoredList">${!scoredProducts.length ? '<div class="spy-empty">Chưa có sản phẩm nào được đánh giá</div>' : scoredProducts.map((p,i) => `
      <div class="spy-scored-card"><div class="spy-scored-header"><span class="spy-scored-name">${p.name}</span><div style="display:flex;align-items:center;gap:10px">${scoreGaugeSVG(p.totalScore)}</div></div>
        <div class="spy-scored-meta"><span class="spy-tag-badge" style="background:${p.color}22;color:${p.color};border:1px solid ${p.color}44">${p.quadrantLabel}</span><span class="spy-scored-checks">${p.checkedCount}/${scoringCriteria.length} tiêu chí</span><span class="spy-scored-date">${p.date}</span></div>
        <div class="spy-scored-criteria">${p.checkedItems.map(c=>`<span class="spy-mini-tag">${c}</span>`).join('')}</div>
        <button class="spy-scored-del" data-idx="${i}">🗑️</button>
      </div>`).join('')}</div>`;
}

// ════════════════════════════════
//  TAB 3: WATCHLIST
// ════════════════════════════════
function renderWatchlistTab() {
  const statuses = ['📋 Planning', '🧪 Testing', '🚀 Running', '📈 Scaled'];
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--space-md)">
      <div class="spy-section-title" style="margin:0">⭐ Watchlist – Ads đang theo dõi (${watchlist.length})</div>
      ${watchlist.length ? '<button class="spy-btn-export" id="spyExportWatchlist">📄 Xuất CSV</button>' : ''}
    </div>
    ${!watchlist.length
      ? '<div class="spy-empty-big"><span style="font-size:64px">👀</span><h3>Watchlist trống</h3><p>Vào tab <strong>Spy Search</strong> → Click "⭐" trên card hoặc trong chi tiết quảng cáo để thêm.</p></div>'
      : `<div class="spy-ad-grid">${watchlist.map((ad,idx) => {
          const db = getDaysBadge(ad.daysRunning);
          const ws = calcWinScore(ad);
          const adStatus = ad.wlStatus || 0;
          const adNote = ad.wlNote || ad.notes || '';
          return `<div class="spy-ad-card" data-id="${ad.id}" data-category="${ad.category}">
            <div class="spy-card-creative">
              <span class="spy-creative-emoji">${ad.thumbnail||'📢'}</span>
              <span class="spy-creative-format spy-fmt-tag-${ad.adFormat}">${ad.adFormat}</span>
              <span class="spy-creative-country">${getCountryFlag(ad.country)}</span>
            </div>
            <div class="spy-card-advertiser"><div class="spy-adv-avatar">${(ad.pageName||'?').charAt(0)}</div><div class="spy-adv-info"><div class="spy-adv-name">${ad.pageName||'Unknown'}</div><div class="spy-adv-sponsor">${ad.country||'—'} · ${ad.daysRunning}d</div></div></div>
            <p class="spy-card-copy">${ad.adCopy || ''}</p>
            <div class="spy-card-footer"><div class="spy-card-tags"><span class="spy-tag-badge ${db.cls}">${db.icon} ${ad.daysRunning}d</span></div></div>
            ${engBarsHTML(ad)}
            <div class="spy-wl-status-bar">${statuses.map((s,si)=>`<div class="spy-wl-status-step ${si<adStatus?'completed':si===adStatus?'active':''}" data-wlidx="${idx}" data-si="${si}">${s}</div>`).join('')}</div>
            <div class="spy-wl-note" data-wlidx="${idx}" title="Click để sửa ghi chú">📝 ${adNote || 'Thêm ghi chú...'}</div>
            <button class="spy-watchlist-remove" data-lib="${ad.libraryId}">🗑️ Xóa khỏi watchlist</button>
          </div>`; }).join('')}</div>`}`;
}

// ════════════════════════════════
//  TAB 4: CROSS-MARKET
// ════════════════════════════════
function renderCrossMarketTab() {
  const pageGroups = {}; currentAds.forEach(a => { if (!pageGroups[a.pageName]) pageGroups[a.pageName]=[]; pageGroups[a.pageName].push(a); });
  const multiPages = Object.entries(pageGroups).filter(([,a])=>a.length>1);
  const catBreak = {}; currentAds.forEach(a => { if (!catBreak[a.category]) catBreak[a.category]={count:0,totalDays:0,totalEng:0,winning:0}; catBreak[a.category].count++; catBreak[a.category].totalDays+=a.daysRunning; catBreak[a.category].totalEng+=(a.likes||0)+(a.comments||0)+(a.shares||0); if(a.daysRunning>=60) catBreak[a.category].winning++; });
  const adsWithScore = currentAds.map(a=>({...a,winScore:calcWinScore(a)})).sort((a,b)=>b.winScore-a.winScore);
  // Country heatmap data
  const countryData = {}; currentAds.forEach(a => { const c=a.country||'Unknown'; if(!countryData[c]) countryData[c]={count:0,eng:0,winning:0}; countryData[c].count++; countryData[c].eng+=(a.likes||0)+(a.comments||0)+(a.shares||0); if(a.daysRunning>=60) countryData[c].winning++; });
  const countryArr = Object.entries(countryData).sort((a,b)=>b[1].count-a[1].count);
  const maxAds = Math.max(...countryArr.map(([,d])=>d.count),1);

  return `
    <div class="spy-section-title">🏆 Winning Detection – Top sản phẩm win</div>
    <div class="spy-winning-grid">${adsWithScore.slice(0,6).map((ad,i)=>`
      <div class="spy-winning-card ${ad.winScore>=5?'spy-winning-highlight':''}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div><div class="spy-winning-rank">#${i+1}</div><div class="spy-winning-name">${ad.pageName}</div></div>
          ${scoreGaugeSVG(ad.winScore)}
        </div>
        <div class="spy-winning-copy">${(ad.adCopy||'').substring(0,80)}${(ad.adCopy||'').length>80?'...':''}</div>
        <div class="spy-winning-tags"><span class="spy-tag-badge ${getDaysBadge(ad.daysRunning).cls}">${ad.daysRunning}d</span>${ad.versions?'<span class="spy-mini-tag">A/B</span>':''}<span class="spy-mini-tag">${ad.category}</span><span class="spy-country-badge">${getCountryFlag(ad.country)} ${ad.country||''}</span></div>
      </div>`).join('')}</div>

    <div class="spy-section-title" style="margin-top:24px">🗺️ Market Heatmap</div>
    <div class="spy-heatmap">${countryArr.map(([name,d])=>{
      const lvl = d.count >= maxAds*0.8 ? 4 : d.count >= maxAds*0.5 ? 3 : d.count >= maxAds*0.3 ? 2 : 1;
      return `<div class="spy-heatmap-cell spy-heat-level-${lvl}">
        <div class="spy-heatmap-flag">${getCountryFlag(name)}</div>
        <div class="spy-heatmap-name">${name}</div>
        <div class="spy-heatmap-ads">${d.count}</div>
        <div class="spy-heatmap-sub">${d.winning} winning · ${fmtK(d.eng)} eng</div>
      </div>`;
    }).join('')}</div>

    <div class="spy-section-title" style="margin-top:24px">💡 Niche Opportunity</div>
    <div class="spy-niche-grid">${Object.entries(catBreak).map(([cat,d])=>{
      const avgDays = Math.round(d.totalDays/d.count);
      const winRate = Math.round(d.winning/d.count*100);
      const opp = winRate >= 50 ? {l:'🔥 Hot Niche',c:'#22c55e'} : winRate >= 25 ? {l:'⚡ Promising',c:'#f59e0b'} : {l:'🆕 Emerging',c:'#6366f1'};
      return `<div class="spy-niche-card">
        <div class="spy-niche-header"><span class="spy-niche-name">${cat==='Cosmetics'?'💄':'💎'} ${cat}</span><span class="spy-tag-badge" style="background:${opp.c}22;color:${opp.c};border:1px solid ${opp.c}44">${opp.l}</span></div>
        <div class="spy-niche-metrics">
          <div class="spy-niche-metric"><div class="spy-niche-metric-val">${d.count}</div><div class="spy-niche-metric-lbl">Ads</div></div>
          <div class="spy-niche-metric"><div class="spy-niche-metric-val">${winRate}%</div><div class="spy-niche-metric-lbl">Win Rate</div></div>
          <div class="spy-niche-metric"><div class="spy-niche-metric-val">${avgDays}d</div><div class="spy-niche-metric-lbl">Avg Running</div></div>
          <div class="spy-niche-metric"><div class="spy-niche-metric-val">${fmtK(d.totalEng)}</div><div class="spy-niche-metric-lbl">Total Eng</div></div>
        </div>
      </div>`;
    }).join('')}</div>

    ${multiPages.length ? `<div class="spy-section-title" style="margin-top:24px">📑 Pages chạy nhiều ads</div>
    <div class="spy-multi-pages">${multiPages.map(([name,ads])=>`
      <div class="spy-multi-page-card"><div class="spy-multi-page-header"><div class="spy-adv-avatar">${name.charAt(0)}</div><div><div class="spy-adv-name">${name}</div><div class="spy-adv-sponsor">${ads.length} ads đang chạy</div></div></div>
      <div class="spy-multi-page-ads">${ads.map(a=>`<div class="spy-mini-ad"><span class="spy-tag-badge ${getDaysBadge(a.daysRunning).cls}">${a.daysRunning}d</span><span class="spy-mini-ad-copy">${(a.adCopy||'').substring(0,60)}...</span></div>`).join('')}</div></div>`).join('')}</div>` : ''}

    <div class="spy-section-title" style="margin-top:24px">🌐 Bảng từ khóa đa ngôn ngữ</div>
    <div class="spy-kw-table-wrap"><table class="spy-kw-table">
      <thead><tr><th>🇻🇳 Tiếng Việt</th><th>🇬🇧 English</th><th>🇸🇦 العربية</th><th>🇹🇭 ไทย</th><th>🇵🇭 Filipino</th><th></th></tr></thead>
      <tbody>${spyKeywords.map(k=>`<tr><td>${k.vi}</td><td>${k.en}</td><td dir="rtl">${k.ar||''}</td><td>${k.th||''}</td><td>${k.ph}</td><td><button class="spy-kw-use-btn" data-keyword="${k.en}">🔍</button></td></tr>`).join('')}</tbody>
    </table></div>`;
}

// ════════════════════════════════
//  AD CARD – FB Ad Library Style (White Card)
// ════════════════════════════════
function renderAdCard(ad) {
  const inWL = watchlist.some(w => w.libraryId === ad.libraryId);
  const versionCount = (ad.allBodies && ad.allBodies.length > 1) ? ad.allBodies.length : (ad.versions ? 2 : 1);
  const startDateFmt = ad.startDate ? new Date(ad.startDate).toLocaleDateString('vi-VN', {day:'numeric',month:'long',year:'numeric'}) : '—';
  const snapshotUrl = ad.adSnapshotUrl || `https://www.facebook.com/ads/library/?id=${ad.libraryId}`;
  const ws = calcWinScore(ad);
  const db = getDaysBadge(ad.daysRunning);
  
  return `<div class="fbl-card" data-id="${ad.id}" data-category="${ad.category}">
    <div class="fbl-header">
      <div class="fbl-status"><span class="fbl-dot ${ad.isActive?'':'fbl-dot-off'}"></span>${ad.isActive?'Hoạt động':'Ngừng'}</div>
      <button class="fbl-menu-btn" data-action="save" data-id="${ad.id}" title="${inWL?'Đã lưu':'Lưu watchlist'}">···</button>
    </div>
    <div class="fbl-meta">
      <div class="fbl-meta-row"><span class="fbl-meta-k">ID thư viện</span><span class="fbl-meta-v">${ad.libraryId}</span></div>
      <div class="fbl-meta-row"><span class="fbl-meta-k">Ngày bắt đầu chạy</span><span class="fbl-meta-v">${startDateFmt}</span></div>
      <div class="fbl-meta-row"><span class="fbl-meta-k">Nền tảng</span><span class="fbl-plats">${getPlatformIcons(ad.platforms)}</span></div>
      ${versionCount > 1 ? `<div class="fbl-versions-tag">${versionCount} quảng cáo sử dụng nội dung và văn bản này</div>` : ''}
    </div>
    <a class="fbl-detail-link" href="${snapshotUrl}" target="_blank" rel="noopener">Xem chi tiết quảng cáo</a>
    ${versionCount > 1 ? `<div class="fbl-detail-link fbl-detail-link-alt spy-card-detail-link" data-id="${ad.id}">Xem chi tiết bản tóm tắt</div>` : `<div class="fbl-detail-link fbl-detail-link-alt spy-card-detail-link" data-id="${ad.id}">Xem tóm tắt</div>`}
    <div class="fbl-sep"></div>
    <div class="fbl-adv">
      <div class="fbl-avatar">${(ad.pageName||'?').charAt(0)}</div>
      <div><div class="fbl-adv-name">${ad.pageName||'Unknown'}</div><div class="fbl-adv-sub">Được tài trợ</div></div>
    </div>
    <div class="fbl-body">${(ad.adCopy||'').substring(0, 180)}${(ad.adCopy||'').length > 180 ? '...' : ''}</div>
    <div class="fbl-creative-wrap">
      ${renderCreativePreview(ad)}
      ${ad.linkTitle ? `<div class="fbl-creative-info"><div class="fbl-creative-title">${ad.linkTitle}</div><div class="fbl-creative-domain">${ad.linkCaption||ad.pageName}</div></div>` : ''}
    </div>
    <div class="fbl-footer">
      <div class="fbl-tags">
        <span class="fbl-tag ${db.cls}">${ad.daysRunning}d</span>
        <span class="fbl-tag fbl-tag-cat">${ad.category==='Cosmetics'?'💄':'💎'} ${ad.category}</span>
        ${ws>=7?`<span class="fbl-tag fbl-tag-win">🏆 Win ${ws}/10</span>`:''}
      </div>
      <div class="fbl-actions">
        <button class="fbl-act-btn spy-card-action-btn" data-action="copy" data-id="${ad.id}">📋 Copy</button>
        <button class="fbl-act-btn spy-card-action-btn" data-action="link" data-id="${ad.id}">🔗 FB Library</button>
        <button class="fbl-act-btn fbl-act-save spy-card-menu-btn ${inWL?'fbl-saved':''}" data-action="save" data-id="${ad.id}">${inWL?'✅':'⭐'}</button>
      </div>
    </div>
  </div>`;
}

// ════════════════════════════════
//  MODAL – FB Library Detail View
// ════════════════════════════════
function renderModalContent(ad) {
  const inWL = watchlist.some(w=>w.libraryId===ad.libraryId);
  const bodies = ad.allBodies && ad.allBodies.length ? ad.allBodies : [ad.adCopy||''];
  const vCount = bodies.length;
  const startDateFmt = ad.startDate ? new Date(ad.startDate).toLocaleDateString('vi-VN', {day:'numeric',month:'long',year:'numeric'}) : '—';
  const snapshotUrl = ad.adSnapshotUrl || `https://www.facebook.com/ads/library/?id=${ad.libraryId}`;

  return `
    <div class="fbl-modal-head">
      <div class="fbl-modal-title">
        <h3>Dữ liệu tóm tắt</h3>
        ${vCount > 1 ? `<span class="fbl-modal-vcount">${vCount} phiên bản quảng cáo</span>` : ''}
      </div>
      <button class="fbl-modal-x" id="spyModalClose">✕</button>
    </div>
    <div class="fbl-modal-stats">
      <div class="fbl-mstat"><div class="fbl-mstat-v">${ad.pageName}</div><div class="fbl-mstat-l">Trang</div></div>
      <div class="fbl-mstat"><div class="fbl-mstat-v">${ad.libraryId}</div><div class="fbl-mstat-l">ID thư viện</div></div>
      <div class="fbl-mstat"><div class="fbl-mstat-v">${startDateFmt}</div><div class="fbl-mstat-l">Ngày bắt đầu chạy</div></div>
      <div class="fbl-mstat"><div class="fbl-mstat-v">${ad.country||'—'}</div><div class="fbl-mstat-l">Quốc gia</div></div>
      <div class="fbl-mstat"><div class="fbl-mstat-v">${ad.daysRunning}d</div><div class="fbl-mstat-l">Đã chạy</div></div>
    </div>
    <div class="fbl-modal-grid">
      ${bodies.map((body, idx) => {
        return `<div class="fbl-vcard">
          <div class="fbl-vcard-head">
            <div class="fbl-status"><span class="fbl-dot"></span>Hoạt động</div>
            <span>···</span>
          </div>
          <div class="fbl-vcard-meta">
            <div>ID thư viện: ${vCount > 1 ? ad.libraryId+'-v'+(idx+1) : ad.libraryId}</div>
            <div>Ngày bắt đầu chạy: ${startDateFmt}</div>
            <div>Nền tảng: ${getPlatformIcons(ad.platforms)}</div>
          </div>
          <a class="fbl-detail-link" href="${snapshotUrl}" target="_blank" rel="noopener">Xem chi tiết quảng cáo</a>
          <div class="fbl-sep"></div>
          <div class="fbl-adv" style="padding:8px 12px">
            <div class="fbl-avatar" style="width:28px;height:28px;font-size:0.55rem">${(ad.pageName||'?').charAt(0)}</div>
            <div><div class="fbl-adv-name" style="font-size:0.7rem">${ad.pageName}</div><div class="fbl-adv-sub">Được tài trợ</div></div>
          </div>
          <div class="fbl-body" style="font-size:0.65rem;padding:6px 12px">${body.substring(0, 150)}${body.length > 150 ? '...' : ''}</div>
          <div class="fbl-creative-wrap" style="min-height:200px">
            ${renderCreativePreview(ad, true)}
          </div>
          <div class="fbl-vcard-foot">
            <button class="fbl-act-btn spy-action-copy" style="font-size:0.6rem">💬 Copy</button>
            <button class="fbl-act-btn spy-action-link" style="font-size:0.6rem">🔗 FB</button>
          </div>
        </div>`;
      }).join('')}
    </div>
    <div class="fbl-modal-bottom">
      <button class="fbl-act-btn fbl-act-primary spy-action-save">${inWL?'✅ Đã lưu':'⭐ Lưu watchlist'}</button>
    </div>`;
}



// ════════════════════════════════
//  TAB CONTENT RENDER
// ════════════════════════════════
function renderTabContent(tab) {
  const c = document.getElementById('spyTabContent'); if (!c) return;
  activeTab = tab;
  switch(tab) { case 'search': c.innerHTML=renderSearchTab(); break; case 'scoring': c.innerHTML=renderScoringTab(); break; case 'watchlist': c.innerHTML=renderWatchlistTab(); break; case 'crossmarket': c.innerHTML=renderCrossMarketTab(); break; }
  bindTabEvents(tab);
}

// ════════════════════════════════
//  EVENTS
// ════════════════════════════════
export function initSpyCenterEvents() {
  document.querySelectorAll('.spy-tab').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.spy-tab').forEach(x=>x.classList.remove('active')); b.classList.add('active'); renderTabContent(b.dataset.tab);
  }));
  const mc = document.getElementById('spyModalClose'), m = document.getElementById('spyModal');
  if (mc) mc.addEventListener('click',()=>{m.style.display='none';});
  if (m) m.addEventListener('click',e=>{if(e.target===m)m.style.display='none';});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m)m.style.display='none';});
  bindTabEvents('search');
}

function bindTabEvents(tab) {
  if (tab==='search') bindSearchEvents();
  if (tab==='scoring') bindScoringEvents();
  if (tab==='watchlist') bindWatchlistEvents();
  if (tab==='crossmarket') bindCrossMarketEvents();
}

function bindSearchEvents() {
  const toggle = document.getElementById('spyModeToggle');
  if (toggle) toggle.addEventListener('change',()=>{ apiMode=toggle.checked; const s=document.getElementById('spyApiStatus'); if(apiMode){s.innerHTML='🟢 API Mode';} else{s.innerHTML='📦 Demo Data';currentAds=[...demoAds];pagingCursor=null;renderTabContent('search');} });
  
  const btn = document.getElementById('spySearchBtn');
  if (btn) btn.addEventListener('click',()=>{
    const q = document.getElementById('spyApiQuery')?.value || '';
    if (!q.trim()) { showToast('Vui lòng nhập từ khóa tìm kiếm', 'warning'); document.getElementById('spyApiQuery')?.focus(); return; }
    apiCountry = document.getElementById('spyCountrySelect')?.value || 'PH';
    const mediaType = document.getElementById('spyMediaType')?.value || 'ALL';
    const adStatus = document.querySelector('input[name="spyAdStatus"]:checked')?.value || 'ACTIVE';
    pagingCursor = null;
    searchAdsApi(q, apiCountry, false, mediaType, adStatus);
  });
  
  const qi = document.getElementById('spyApiQuery');
  if (qi) qi.addEventListener('keydown', e => { if(e.key==='Enter') document.getElementById('spySearchBtn')?.click(); });
  
  // Clear button
  const clearBtn = document.getElementById('spySearchClear');
  if (clearBtn) clearBtn.addEventListener('click', () => { const q = document.getElementById('spyApiQuery'); if(q) { q.value=''; q.focus(); } });
  
  const lm = document.getElementById('spyLoadMoreBtn');
  if (lm) lm.addEventListener('click',()=>{
    const q = document.getElementById('spyApiQuery')?.value || '';
    const mediaType = document.getElementById('spyMediaType')?.value || 'ALL';
    const adStatus = document.querySelector('input[name="spyAdStatus"]:checked')?.value || 'ACTIVE';
    searchAdsApi(q, apiCountry, true, mediaType, adStatus);
  });
  
  // Keyword chips → fill search input and auto-search
  document.querySelectorAll('.spy-kw-chip:not(.spy-kw-more)').forEach(c=>c.addEventListener('click',()=>{
    const q = document.getElementById('spyApiQuery');
    if(q) { q.value = c.dataset.en; document.getElementById('spySearchBtn')?.click(); }
  }));
  const mb = document.getElementById('spyKwMoreBtn');
  if (mb) mb.addEventListener('click',()=>{ const ch=document.getElementById('spyKwChips'); if(ch){ch.innerHTML=spyKeywords.map(k=>`<button class="spy-kw-chip" data-en="${k.en}" title="${k.vi} | ${k.en} | ${k.ar||''}">${k.vi}</button>`).join(''); ch.querySelectorAll('.spy-kw-chip').forEach(c=>c.addEventListener('click',()=>{const q=document.getElementById('spyApiQuery');if(q)q.value=c.dataset.en;}));} });
  // Filters
  const cat = document.getElementById('spyCategoryFilter');
  if (cat) cat.addEventListener('change',()=>{activeCategory=cat.value;filterCards();});
  const sort = document.getElementById('spySortBy');
  if (sort) sort.addEventListener('change',()=>{sortBy=sort.value;filterCards();});
  const search = document.getElementById('spySearchInput');
  if (search) search.addEventListener('input',e=>{searchQuery=e.target.value.toLowerCase();filterCards();});
  // Detail links (open modal)
  document.querySelectorAll('.spy-card-detail-link').forEach(b=>b.addEventListener('click',()=>{const ad=currentAds.find(a=>String(a.id)===b.dataset.id);if(ad)openModal(ad);}));
  // Quick actions (save/copy/link buttons)
  document.querySelectorAll('.spy-card-menu-btn, .spy-card-action-btn').forEach(b=>b.addEventListener('click',e=>{
    e.stopPropagation();
    const ad=currentAds.find(a=>String(a.id)===b.dataset.id); if(!ad)return;
    if(b.dataset.action==='save'){if(!watchlist.some(w=>w.libraryId===ad.libraryId)){watchlist.push({...ad,wlStatus:0,wlNote:''});localStorage.setItem('spyWatchlist',JSON.stringify(watchlist));showToast(`Đã lưu "${ad.pageName}" vào watchlist`,'success');updateTabCount();}}
    if(b.dataset.action==='copy'){navigator.clipboard.writeText(ad.adCopy||'');showToast('Đã copy ad copy!','success');}
    if(b.dataset.action==='link'){window.open(ad.adSnapshotUrl||`https://www.facebook.com/ads/library/?id=${ad.libraryId}`,'_blank');}
  }));
  // PDF export
  const pdfBtn = document.getElementById('spyExportPdf');
  if (pdfBtn) pdfBtn.addEventListener('click', exportSpyReport);
}

function bindScoringEvents() {
  const cbs = document.querySelectorAll('#spyChecklist input[type=checkbox]');
  cbs.forEach(cb=>cb.addEventListener('change',updateScorePreview));
  const q = document.getElementById('scoreQuadrant');
  if (q) q.addEventListener('change',updateScorePreview);
  const sb = document.getElementById('scoreSaveBtn');
  if (sb) sb.addEventListener('click',saveScore);
  document.querySelectorAll('.spy-scored-del').forEach(b=>b.addEventListener('click',()=>{scoredProducts.splice(parseInt(b.dataset.idx),1);localStorage.setItem('spyScoredProducts',JSON.stringify(scoredProducts));renderTabContent('scoring');showToast('Đã xóa đánh giá','info');}));
  const ex = document.getElementById('spyExportScored');
  if (ex) ex.addEventListener('click',()=>exportCSV(scoredProducts.map(p=>({Name:p.name,Score:p.totalScore,Quadrant:p.quadrantLabel,Criteria:p.checkedItems.join('; '),Date:p.date})),'scored_products.csv'));
}

function bindWatchlistEvents() {
  document.querySelectorAll('.spy-detail-btn').forEach(b=>b.addEventListener('click',()=>{const ad=watchlist.find(a=>String(a.id)===b.dataset.id)||currentAds.find(a=>String(a.id)===b.dataset.id);if(ad)openModal(ad);}));
  document.querySelectorAll('.spy-watchlist-remove').forEach(b=>b.addEventListener('click',()=>{watchlist=watchlist.filter(w=>w.libraryId!==b.dataset.lib);localStorage.setItem('spyWatchlist',JSON.stringify(watchlist));renderTabContent('watchlist');updateTabCount();showToast('Đã xóa khỏi watchlist','info');}));
  // Status tracking
  document.querySelectorAll('.spy-wl-status-step').forEach(s=>s.addEventListener('click',()=>{const idx=parseInt(s.dataset.wlidx),si=parseInt(s.dataset.si);if(watchlist[idx]){watchlist[idx].wlStatus=si;localStorage.setItem('spyWatchlist',JSON.stringify(watchlist));renderTabContent('watchlist');showToast('Cập nhật trạng thái','success');}}));
  // Inline note editing
  document.querySelectorAll('.spy-wl-note').forEach(n=>n.addEventListener('click',()=>{const idx=parseInt(n.dataset.wlidx);const cur=watchlist[idx]?.wlNote||watchlist[idx]?.notes||'';const inp=document.createElement('input');inp.className='spy-wl-note-input';inp.value=cur;inp.placeholder='Nhập ghi chú...';n.replaceWith(inp);inp.focus();inp.addEventListener('blur',()=>{watchlist[idx].wlNote=inp.value;localStorage.setItem('spyWatchlist',JSON.stringify(watchlist));renderTabContent('watchlist');showToast('Đã lưu ghi chú','success');});inp.addEventListener('keydown',e=>{if(e.key==='Enter')inp.blur();});}));
  const ex = document.getElementById('spyExportWatchlist');
  if (ex) ex.addEventListener('click',()=>exportCSV(watchlist.map(a=>({Page:a.pageName,Category:a.category,Days:a.daysRunning,Country:a.country,AdCopy:(a.adCopy||'').substring(0,100),Note:a.wlNote||a.notes||''})),'watchlist.csv'));
}

function bindCrossMarketEvents() {
  document.querySelectorAll('.spy-kw-use-btn').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('.spy-tab').forEach(x=>x.classList.remove('active'));
    document.querySelector('.spy-tab[data-tab="search"]')?.classList.add('active');
    renderTabContent('search');
    setTimeout(()=>{const q=document.getElementById('spyApiQuery');if(q)q.value=b.dataset.keyword;},100);
  }));
}

function openModal(ad) {
  const m=document.getElementById('spyModal'),b=document.getElementById('spyModalBody'); if(!m||!b)return;
  b.innerHTML=renderModalContent(ad); m.style.display='flex';
  // Close button (now inside modal body)
  b.querySelector('#spyModalClose')?.addEventListener('click',()=>{m.style.display='none';});
  // All copy buttons in version cards
  b.querySelectorAll('.spy-action-copy').forEach(btn=>btn.addEventListener('click',function(){navigator.clipboard.writeText(ad.adCopy||'');this.textContent='✅ Copied!';showToast('Đã copy ad copy!','success');setTimeout(()=>{this.textContent='💬 Copy';},2000);}));
  // All link buttons in version cards
  b.querySelectorAll('.spy-action-link').forEach(btn=>btn.addEventListener('click',()=>window.open(ad.adSnapshotUrl||`https://www.facebook.com/ads/library/?id=${ad.libraryId}`,'_blank')));
  // View creative links
  b.querySelectorAll('.spy-modal-view-creative').forEach(btn=>btn.addEventListener('click',()=>{const url=btn.dataset.url; if(url)window.open(url,'_blank'); else showToast('Không có creative URL','warning');}));
  // Save to watchlist
  b.querySelector('.spy-action-save')?.addEventListener('click',function(){if(!watchlist.some(w=>w.libraryId===ad.libraryId)){watchlist.push({...ad,wlStatus:0,wlNote:''});localStorage.setItem('spyWatchlist',JSON.stringify(watchlist));this.textContent='✅ Đã lưu';updateTabCount();showToast(`Đã lưu "${ad.pageName}"`,'success');}});
}

function filterCards() {
  const cards=document.querySelectorAll('.fbl-card'); let vis=0;
  let sorted=[...currentAds];
  if(sortBy==='daysRunning')sorted.sort((a,b)=>b.daysRunning-a.daysRunning);
  else if(sortBy==='newest')sorted.sort((a,b)=>new Date(b.startDate||0)-new Date(a.startDate||0));
  else if(sortBy==='engagement')sorted.sort((a,b)=>((b.likes||0)+(b.comments||0)+(b.shares||0))-((a.likes||0)+(a.comments||0)+(a.shares||0)));
  else if(sortBy==='winScore')sorted.sort((a,b)=>calcWinScore(b)-calcWinScore(a));
  cards.forEach(card=>{const ad=currentAds.find(a=>String(a.id)===card.dataset.id);if(!ad)return;const catOk=!activeCategory||ad.category===activeCategory;const searchOk=!searchQuery||(ad.pageName||'').toLowerCase().includes(searchQuery)||(ad.adCopy||'').toLowerCase().includes(searchQuery);if(catOk&&searchOk){card.style.display='';card.style.order=sorted.findIndex(a=>String(a.id)===card.dataset.id);vis++;}else card.style.display='none';});
  const cnt=document.getElementById('spyResultCount'); if(cnt)cnt.textContent=`~${vis} kết quả`;
}

function updateScorePreview() {
  const checked=document.querySelectorAll('#spyChecklist input:checked').length;
  const qId=document.getElementById('scoreQuadrant')?.value||'AB';
  const q=productMatrix.find(m=>m.id===qId);
  const total=Math.min(10,Math.round(((q?.score||3)/5)*5+(checked/scoringCriteria.length)*5));
  const p=document.getElementById('scorePreview');
  if(p)p.innerHTML=`Điểm: <strong style="color:${total>=7?'#22c55e':total>=4?'#f59e0b':'#ef4444'}">${total}/10</strong>`;
}

function saveScore() {
  const name=document.getElementById('scoreProductName')?.value;
  if(!name){showToast('Nhập tên sản phẩm!','warning');return;}
  const qId=document.getElementById('scoreQuadrant')?.value||'AB';
  const q=productMatrix.find(m=>m.id===qId);
  const checkedItems=[];
  document.querySelectorAll('#spyChecklist input:checked').forEach(cb=>{const c=scoringCriteria.find(s=>s.id===cb.dataset.criteria);if(c)checkedItems.push(c.icon+' '+c.label);});
  const total=Math.min(10,Math.round(((q?.score||3)/5)*5+(checkedItems.length/scoringCriteria.length)*5));
  scoredProducts.unshift({name,quadrant:qId,quadrantLabel:q?.label||'',color:q?.color||'#6b7280',checkedCount:checkedItems.length,checkedItems,totalScore:total,date:new Date().toLocaleDateString('vi-VN')});
  localStorage.setItem('spyScoredProducts',JSON.stringify(scoredProducts));
  renderTabContent('scoring');
  showToast(`Đã lưu đánh giá "${name}" – ${total}/10`,'success');
}

function updateTabCount() {
  const c=document.querySelector('.spy-tab[data-tab="watchlist"] .spy-tab-count');
  if(c)c.textContent=watchlist.length;
}
