// ========================================
// Header Component with Shop Selector
// ========================================

import { shops } from '../data/demo-data.js';

const pageTitles = {
  'dashboard': '📊 Dashboard',
  'spy-center': '🔍 Spy Ads Center',
  'campaign-care': '📈 Campaign Care',
  'content-studio': '✏️ Content Studio',
  'chatbot-scripts': '🤖 Chatbot Scripts',
  'ads-manager': '📢 Ads Manager',
  'pos-orders': '🛒 POS Orders',
  'stock-alerts': '🔔 Stock Alerts',
};

export function renderHeader(activePage, currentShop = 'all') {
  const shop = shops.find(s => s.id === currentShop) || shops[0];
  
  return `
    <header class="header">
      <div class="header-left">
        <h2>${pageTitles[activePage] || 'Dashboard'}</h2>
      </div>
      <div class="header-right">
        <div class="shop-selector">
          <button class="shop-selector-btn" id="shopSelectorBtn">
            <span class="shop-flag">${shop.flag}</span>
            <span>${shop.name}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <div class="shop-dropdown" id="shopDropdown">
            ${shops.map(s => `
              <div class="shop-dropdown-item ${s.id === currentShop ? 'active' : ''}" data-shop-id="${s.id}">
                <span class="shop-flag">${s.flag}</span>
                <span>${s.name}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </header>
  `;
}

export function initHeaderEvents(onShopChange) {
  const btn = document.getElementById('shopSelectorBtn');
  const dropdown = document.getElementById('shopDropdown');
  
  if (btn && dropdown) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('open');
    });
    
    dropdown.querySelectorAll('.shop-dropdown-item').forEach(item => {
      item.addEventListener('click', () => {
        const shopId = item.dataset.shopId;
        dropdown.classList.remove('open');
        if (onShopChange) onShopChange(shopId);
      });
    });
    
    document.addEventListener('click', () => {
      dropdown.classList.remove('open');
    });
  }
}
