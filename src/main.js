// ========================================
// Marketing Automation Platform
// Main Entry – Router
// ========================================

import './styles/index.css';
import { renderSidebar, initSidebarEvents } from './components/sidebar.js';
import { renderHeader, initHeaderEvents } from './components/header.js';
import { renderDashboard, initDashboardCharts } from './pages/dashboard.js';
import { renderSpyCenter, initSpyCenterEvents } from './pages/spy-center.js';
import { renderCampaignCare, initCampaignCareEvents } from './pages/campaign-care.js';
import { renderContentStudio } from './pages/content-studio.js';
import { renderChatbotScripts } from './pages/chatbot-scripts.js';
import { renderAdsManager } from './pages/ads-manager.js';
import { renderPosOrders, initPosOrdersEvents } from './pages/pos-orders.js';
import { renderStockAlerts, initStockAlertsEvents } from './pages/stock-alerts.js';

// ── State ──
let currentPage = 'dashboard';
let currentShop = 'all';

// ── Page Renderers ──
const pages = {
  'dashboard': { render: renderDashboard, init: initDashboardCharts },
  'spy-center': { render: renderSpyCenter, init: initSpyCenterEvents },
  'campaign-care': { render: renderCampaignCare, init: initCampaignCareEvents },
  'content-studio': { render: renderContentStudio },
  'chatbot-scripts': { render: renderChatbotScripts },
  'ads-manager': { render: renderAdsManager },
  'pos-orders': { render: renderPosOrders, init: initPosOrdersEvents },
  'stock-alerts': { render: renderStockAlerts, init: initStockAlertsEvents },
};

// ── Render App ──
function renderApp() {
  const app = document.getElementById('app');
  const page = pages[currentPage] || pages['dashboard'];

  app.innerHTML = `
    ${renderSidebar(currentPage)}
    <div class="main-area">
      ${renderHeader(currentPage, currentShop)}
      <div class="page-content">
        ${page.render(currentShop)}
      </div>
    </div>
  `;

  // Init events
  initNavEvents();
  initSidebarEvents();
  initHeaderEvents(handleShopChange);
  
  // Page-specific init
  if (page.init) {
    setTimeout(() => page.init(), 50);
  }
}

// ── Navigation ──
function initNavEvents() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      if (page && page !== currentPage) {
        currentPage = page;
        renderApp();
      }
    });
  });
}

// ── Shop Change ──
function handleShopChange(shopId) {
  currentShop = shopId;
  renderApp();
}

// ── Hash Routing ──
function handleHashChange() {
  const hash = window.location.hash.replace('#', '');
  if (hash && pages[hash]) {
    currentPage = hash;
    renderApp();
  }
}

window.addEventListener('hashchange', handleHashChange);

// ── Init ──
handleHashChange();
if (!window.location.hash || !pages[window.location.hash.replace('#', '')]) {
  renderApp();
}
