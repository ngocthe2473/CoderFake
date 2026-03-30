// ========================================
// Content Studio Page
// ========================================

import { contentItems } from '../data/demo-data.js';

const templates = [
  { id: 'AIDA', name: 'AIDA', color: '#6366f1', bg: 'rgba(99,102,241,0.15)', desc: 'Attention → Interest → Desire → Action', example: 'Phù hợp cho ads trực tiếp, bán hàng mạnh' },
  { id: 'PAS', name: 'PAS', color: '#22d3ee', bg: 'rgba(34,211,238,0.15)', desc: 'Problem → Agitate → Solution', example: 'Phù hợp cho sản phẩm giải quyết vấn đề' },
  { id: 'HSO', name: 'Hook-Story-Offer', color: '#34d399', bg: 'rgba(52,211,153,0.15)', desc: 'Hook → Story → Offer', example: 'Phù hợp cho content dạng storytelling' },
  { id: 'FAB', name: 'FAB', color: '#fbbf24', bg: 'rgba(251,191,36,0.15)', desc: 'Features → Advantages → Benefits', example: 'Phù hợp cho sản phẩm nhiều tính năng' },
];

export function renderContentStudio(shopId = 'all') {
  return `
    <div class="animate-in">
      <div class="toolbar">
        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input type="text" placeholder="Tìm content...">
        </div>
        <button class="btn btn-primary">+ Tạo Content Mới</button>
      </div>

      <h3 style="color: var(--text-heading); margin-bottom: 12px; font-size: 1rem;">📝 Content Templates</h3>
      <div class="grid-4 mb-lg">
        ${templates.map(t => `
          <div class="template-card">
            <span class="template-card-tag" style="background: ${t.bg}; color: ${t.color};">${t.name}</span>
            <h4>${t.desc}</h4>
            <p>${t.example}</p>
            <div style="margin-top: 12px; display: flex; gap: 8px;">
              <button class="btn btn-primary btn-sm">Sử dụng</button>
              <button class="btn btn-secondary btn-sm">Xem mẫu</button>
            </div>
          </div>
        `).join('')}
      </div>

      <h3 style="color: var(--text-heading); margin-bottom: 12px; font-size: 1rem;">📄 Content đã tạo (${contentItems.length})</h3>
      <div class="table-container mb-lg">
        <table>
          <thead>
            <tr>
              <th>Tiêu đề</th>
              <th>Template</th>
              <th>Sản phẩm</th>
              <th>Loại</th>
              <th>Trạng thái</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${contentItems.map(item => `
              <tr>
                <td style="font-weight: 600; color: var(--text-heading);">${item.title}</td>
                <td><span class="badge" style="background: ${templates.find(t=>t.id===item.template)?.bg || 'rgba(99,102,241,0.15)'}; color: ${templates.find(t=>t.id===item.template)?.color || '#818cf8'};">${item.template}</span></td>
                <td>${item.productName}</td>
                <td>${item.type === 'ad_copy' ? '📢 Ad Copy' : '📝 Post'}</td>
                <td><span class="badge badge-${item.status === 'published' ? 'active' : 'testing'}">${item.status}</span></td>
                <td>
                  <button class="btn btn-ghost btn-sm">✏️ Edit</button>
                  <button class="btn btn-ghost btn-sm">📋 Copy</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <h3 style="color: var(--text-heading); margin-bottom: 12px; font-size: 1rem;">🖼️ Saved Creatives</h3>
      <div class="grid-4">
        ${['🧴 Vitamin C Serum', '💄 Matte Lipstick', '☀️ Sunscreen SPF50', '🌹 Body Oil'].map((item, i) => `
          <div class="card" style="text-align: center; padding: 24px;">
            <div style="font-size: 48px; margin-bottom: 12px;">${item.split(' ')[0]}</div>
            <div style="font-size: 0.85rem; font-weight: 600; color: var(--text-heading);">${item.split(' ').slice(1).join(' ')}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 4px;">Creative #${i + 1}</div>
            <div style="display: flex; gap: 6px; justify-content: center; margin-top: 12px;">
              <button class="btn btn-secondary btn-sm">👁️ Xem</button>
              <button class="btn btn-ghost btn-sm">📥 Tải</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
