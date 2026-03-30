// ========================================
// Chatbot Scripts Page
// ========================================

import { chatbotScripts } from '../data/demo-data.js';

export function renderChatbotScripts(shopId = 'all') {
  return `
    <div class="animate-in">
      <div class="toolbar">
        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input type="text" placeholder="Tìm kịch bản...">
        </div>
        <select class="filter-select">
          <option value="">Tất cả platforms</option>
          <option value="pancake">Pancake</option>
          <option value="botcake">Botcake</option>
        </select>
        <button class="btn btn-primary">+ Tạo kịch bản mới</button>
      </div>

      <div class="grid-2 mb-lg">
        <div>
          <h3 style="color: var(--text-heading); margin-bottom: 12px; font-size: 1rem;">📋 Script List</h3>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${chatbotScripts.map(s => `
              <div class="card" style="padding: 16px; cursor: pointer;" data-script-id="${s.id}">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span class="badge badge-${s.platform}">${s.platform === 'pancake' ? '🥞 Pancake' : '🤖 Botcake'}</span>
                    <span class="badge badge-${s.status === 'active' ? 'active' : s.status === 'draft' ? 'testing' : 'killed'}">${s.status}</span>
                  </div>
                  <span style="font-size: 0.7rem; color: var(--text-muted);">Updated: ${s.lastUpdated}</span>
                </div>
                <div style="font-weight: 600; color: var(--text-heading); font-size: 0.9rem;">${s.name}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 4px;">${s.flowNodes.length} nodes · ${s.flowNodes.join(' → ')}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div>
          <h3 style="color: var(--text-heading); margin-bottom: 12px; font-size: 1rem;">🔀 Flow Preview</h3>
          <div class="card" style="min-height: 400px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
              <span class="badge badge-pancake">🥞 Pancake</span>
              <span style="font-weight: 600; color: var(--text-heading);">Chào hàng Skincare - Saudi</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${['Welcome|👋 Chào mừng khách hàng|Xin chào! Bạn muốn tìm hiểu sản phẩm skincare nào?',
                 'Hỏi nhu cầu da|🔍 Phân loại da|Da bạn thuộc loại: Dầu / Khô / Hỗn hợp / Nhạy cảm?',
                 'Giới thiệu SP|📦 Sản phẩm phù hợp|Dựa vào loại da, giới thiệu 2-3 sản phẩm phù hợp',
                 'Giá & Ưu đãi|💰 Báo giá|Giá gốc + ưu đãi đặc biệt + Free shipping',
                 'Chốt đơn|🛒 Xác nhận đặt hàng|Thu thập: Tên, SĐT, Địa chỉ',
                 'Upsell|🎁 Bán thêm|Gợi ý sản phẩm bổ sung với giá combo'
              ].map((node, i) => {
                const [title, icon, desc] = node.split('|');
                return `
                  <div class="flow-node" style="width: 100%; text-align: left; display: flex; align-items: center; gap: 12px;">
                    <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--gradient-primary); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: white; flex-shrink: 0;">${i + 1}</div>
                    <div style="flex: 1;">
                      <div class="flow-node-title">${icon}</div>
                      <div class="flow-node-desc">${desc}</div>
                    </div>
                  </div>
                  ${i < 5 ? '<div style="margin-left: 14px; width: 2px; height: 12px; background: var(--border-color);"></div>' : ''}
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>

      <h3 style="color: var(--text-heading); margin-bottom: 12px; font-size: 1rem;">📚 Template Library</h3>
      <div class="grid-3">
        ${[
          { name: 'Chào hàng & Chốt đơn', desc: 'Flow bán hàng cơ bản: chào → tư vấn → giá → chốt', icon: '🛍️', nodes: 5 },
          { name: 'CSKH sau mua', desc: 'Hỗ trợ sau bán: xác nhận → HDSD → feedback', icon: '💬', nodes: 4 },
          { name: 'Flash Sale', desc: 'Broadcast sale: thông báo → sản phẩm → countdown → order', icon: '⚡', nodes: 4 },
          { name: 'FAQ Bot', desc: 'Trả lời tự động câu hỏi thường gặp', icon: '❓', nodes: 6 },
          { name: 'Remarketing', desc: 'Nhắc nhở khách chưa mua: follow-up → ưu đãi → urgency', icon: '🔄', nodes: 3 },
          { name: 'Upsell Cross-sell', desc: 'Gợi ý sản phẩm bổ sung cho khách đã mua', icon: '🎁', nodes: 4 },
        ].map(t => `
          <div class="template-card">
            <div style="font-size: 28px; margin-bottom: 8px;">${t.icon}</div>
            <h4>${t.name}</h4>
            <p>${t.desc}</p>
            <div style="margin-top: 8px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 0.7rem; color: var(--text-muted);">${t.nodes} nodes</span>
              <button class="btn btn-primary btn-sm">Sử dụng</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
