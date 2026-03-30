// ========================================
// Ads Manager Page
// ========================================

import { campaigns } from '../data/demo-data.js';

export function renderAdsManager(shopId = 'all') {
  const filtered = shopId === 'all' ? campaigns : campaigns.filter(c => c.shopId === shopId);
  const activeCamps = filtered.filter(c => c.status === 'active' || c.status === 'testing');
  const totalDailyBudget = activeCamps.reduce((sum, c) => sum + c.dailyBudget, 0);

  return `
    <div class="animate-in">
      <div class="toolbar">
        <button class="btn btn-primary" id="createAdBtn">+ Tạo Campaign Mới</button>
        <button class="btn btn-secondary">📋 Nhân bản campaign</button>
      </div>

      <div class="stat-cards">
        <div class="stat-card primary">
          <div class="stat-card-header"><div class="stat-card-icon">📢</div></div>
          <div class="stat-card-value">${activeCamps.length}</div>
          <div class="stat-card-label">Active Campaigns</div>
        </div>
        <div class="stat-card amber">
          <div class="stat-card-header"><div class="stat-card-icon">💰</div></div>
          <div class="stat-card-value">$${totalDailyBudget}</div>
          <div class="stat-card-label">Daily Budget</div>
        </div>
        <div class="stat-card blue">
          <div class="stat-card-header"><div class="stat-card-icon">🎯</div></div>
          <div class="stat-card-value">${activeCamps.reduce((sum, c) => sum + c.results, 0)}</div>
          <div class="stat-card-label">Total Results</div>
        </div>
      </div>

      <div class="card mb-lg">
        <h3 style="margin-bottom: 16px; color: var(--text-heading); font-size: 1rem;">🚀 Campaign Creation Wizard</h3>
        <div class="wizard-steps">
          <div class="wizard-step active">
            <div class="wizard-step-number">1</div>
            <span class="wizard-step-label">Content & Creative</span>
          </div>
          <div class="wizard-divider"></div>
          <div class="wizard-step">
            <div class="wizard-step-number">2</div>
            <span class="wizard-step-label">Targeting & Audience</span>
          </div>
          <div class="wizard-divider"></div>
          <div class="wizard-step">
            <div class="wizard-step-number">3</div>
            <span class="wizard-step-label">Budget & Schedule</span>
          </div>
        </div>
        <div class="grid-2">
          <div>
            <div class="form-group">
              <label class="form-label">Tên Campaign</label>
              <input type="text" class="input" placeholder="VD: Serum HA - Saudi Q2 2026">
            </div>
            <div class="form-group">
              <label class="form-label">Objective</label>
              <select class="select">
                <option>Messages (Tin nhắn)</option>
                <option>Conversions (Chuyển đổi)</option>
                <option>Traffic</option>
                <option>Engagement</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Ad Copy</label>
              <textarea class="textarea" placeholder="Viết nội dung quảng cáo..."></textarea>
            </div>
          </div>
          <div>
            <div class="form-group">
              <label class="form-label">Target Shop</label>
              <select class="select">
                <option>🇸🇦 Saudi Arabia</option>
                <option>🇦🇪 UAE</option>
                <option>🇴🇲 Oman</option>
                <option>🇰🇼 Kuwait</option>
                <option>🇶🇦 Qatar</option>
                <option>🇧🇭 Bahrain</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Daily Budget ($)</label>
              <input type="number" class="input" placeholder="50" value="50">
            </div>
            <div class="form-group">
              <label class="form-label">Duration</label>
              <div class="grid-2">
                <input type="date" class="input" value="2026-03-24">
                <input type="date" class="input" value="2026-03-30">
              </div>
            </div>
            <button class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 8px;">Next: Targeting →</button>
          </div>
        </div>
      </div>

      <h3 style="color: var(--text-heading); margin-bottom: 12px; font-size: 1rem;">📢 Active Campaigns</h3>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Status</th>
              <th>Budget/Day</th>
              <th>Spent Today</th>
              <th>Results Today</th>
              <th>ROAS</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${activeCamps.map(c => `
              <tr>
                <td style="font-weight: 600; color: var(--text-heading);">${c.name}</td>
                <td><span class="badge badge-${c.status}">${c.status}</span></td>
                <td>$${c.dailyBudget}</td>
                <td>$${(c.dailyBudget * 0.7).toFixed(0)}</td>
                <td>${Math.round(c.results / 7)}</td>
                <td style="font-weight: 700; color: ${c.roas >= 2 ? 'var(--accent-emerald)' : 'var(--accent-amber)'};">${c.roas.toFixed(2)}x</td>
                <td>
                  <button class="btn btn-ghost btn-sm">⏸️</button>
                  <button class="btn btn-ghost btn-sm">📋</button>
                  <button class="btn btn-ghost btn-sm">📈</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <h3 style="color: var(--text-heading); margin: 16px 0 12px; font-size: 1rem;">👥 Saved Audiences</h3>
      <div class="grid-3">
        ${[
          { name: 'Saudi - Women 25-45', size: '2.1M', desc: 'Interest: Skincare, Beauty, Shopping' },
          { name: 'UAE - High Income', size: '850K', desc: 'Interest: Luxury, Premium Products' },
          { name: 'Gulf - Makeup Lovers', size: '3.5M', desc: 'Interest: Makeup, Cosmetics, Fashion' },
        ].map(a => `
          <div class="card" style="padding: 16px;">
            <div style="font-weight: 600; color: var(--text-heading); font-size: 0.9rem;">${a.name}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted); margin: 4px 0;">${a.desc}</div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
              <span style="font-size: 0.8rem; color: var(--accent-primary-light); font-weight: 600;">👥 ${a.size}</span>
              <button class="btn btn-secondary btn-sm">Sử dụng</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
