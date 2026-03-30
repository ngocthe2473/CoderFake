// ========================================
// Dashboard Page
// ========================================

import { campaigns, getDashboardStats, getROASTrend, getCPCByShop } from '../data/demo-data.js';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export function renderDashboard(shopId = 'all') {
  const stats = getDashboardStats(shopId);
  const filtered = shopId === 'all' ? campaigns : campaigns.filter(c => c.shopId === shopId);
  const topCamps = [...filtered].sort((a, b) => b.roas - a.roas).slice(0, 5);

  return `
    <div class="animate-in">
      <div class="stat-cards">
        <div class="stat-card blue">
          <div class="stat-card-header">
            <div class="stat-card-icon">📊</div>
            <span class="stat-card-change up">+12%</span>
          </div>
          <div class="stat-card-value">${stats.totalCampaigns}</div>
          <div class="stat-card-label">Total Campaigns</div>
        </div>
        <div class="stat-card green">
          <div class="stat-card-header">
            <div class="stat-card-icon">🟢</div>
            <span class="stat-card-change up">+2</span>
          </div>
          <div class="stat-card-value">${stats.activeCampaigns}</div>
          <div class="stat-card-label">Active Campaigns</div>
        </div>
        <div class="stat-card primary">
          <div class="stat-card-header">
            <div class="stat-card-icon">📈</div>
            <span class="stat-card-change ${stats.avgRoas >= 2 ? 'up' : 'down'}">${stats.avgRoas.toFixed(1)}x</span>
          </div>
          <div class="stat-card-value">${stats.avgRoas.toFixed(2)}x</div>
          <div class="stat-card-label">Avg ROAS</div>
        </div>
        <div class="stat-card amber">
          <div class="stat-card-header">
            <div class="stat-card-icon">💰</div>
            <span class="stat-card-change up">+$${(stats.totalSpend * 0.08).toFixed(0)}</span>
          </div>
          <div class="stat-card-value">$${stats.totalSpend.toLocaleString()}</div>
          <div class="stat-card-label">Total Spend</div>
        </div>
        <div class="stat-card rose">
          <div class="stat-card-header">
            <div class="stat-card-icon">💵</div>
            <span class="stat-card-change up">+15%</span>
          </div>
          <div class="stat-card-value">$${stats.totalRevenue.toLocaleString()}</div>
          <div class="stat-card-label">Total Revenue</div>
        </div>
      </div>

      <div class="chart-grid">
        <div class="chart-card">
          <h3>📈 ROAS Trend (7 ngày)</h3>
          <div class="chart-wrapper">
            <canvas id="roasChart"></canvas>
          </div>
        </div>
        <div class="chart-card">
          <h3>💲 CPC by Shop</h3>
          <div class="chart-wrapper">
            <canvas id="cpcChart"></canvas>
          </div>
        </div>
      </div>

      <div class="table-container">
        <div class="table-header">
          <h3>🏆 Top Campaigns by ROAS</h3>
        </div>
        <table>
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Status</th>
              <th>Spend</th>
              <th>Revenue</th>
              <th>ROAS</th>
              <th>CPC</th>
              <th>AI</th>
            </tr>
          </thead>
          <tbody>
            ${topCamps.map(c => `
              <tr>
                <td style="font-weight: 600; color: var(--text-heading);">${c.name}</td>
                <td><span class="badge badge-${c.status}">${c.status}</span></td>
                <td>$${c.totalSpend.toLocaleString()}</td>
                <td style="color: var(--accent-emerald);">$${c.revenue.toLocaleString()}</td>
                <td style="font-weight: 700; color: ${c.roas >= 2 ? 'var(--accent-emerald)' : c.roas >= 1 ? 'var(--accent-amber)' : 'var(--accent-rose)'};">${c.roas.toFixed(2)}x</td>
                <td>$${c.cpc.toFixed(2)}</td>
                <td><span class="badge badge-${c.aiRecommendation}">${c.aiRecommendation === 'scale' ? '🟢 SCALE' : c.aiRecommendation === 'optimize' ? '🟡 OPTIMIZE' : '🔴 KILL'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function initDashboardCharts() {
  const roasData = getROASTrend();
  const cpcData = getCPCByShop();

  const roasCtx = document.getElementById('roasChart');
  if (roasCtx) {
    new Chart(roasCtx, {
      type: 'line',
      data: {
        labels: roasData.map(d => d.day),
        datasets: [{
          label: 'ROAS',
          data: roasData.map(d => d.roas),
          borderColor: '#818cf8',
          backgroundColor: 'rgba(129, 140, 248, 0.1)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#818cf8',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: { grid: { color: 'rgba(99, 115, 255, 0.06)' }, ticks: { color: '#5a5e7e', font: { size: 11 } } },
          y: { grid: { color: 'rgba(99, 115, 255, 0.06)' }, ticks: { color: '#5a5e7e', font: { size: 11 } }, beginAtZero: false }
        }
      }
    });
  }

  const cpcCtx = document.getElementById('cpcChart');
  if (cpcCtx) {
    new Chart(cpcCtx, {
      type: 'bar',
      data: {
        labels: cpcData.map(d => d.shop),
        datasets: [{
          label: 'Avg CPC ($)',
          data: cpcData.map(d => d.cpc),
          backgroundColor: ['#6366f1', '#22d3ee', '#34d399', '#fbbf24', '#fb7185', '#a78bfa'],
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#5a5e7e', font: { size: 10 } } },
          y: { grid: { color: 'rgba(99, 115, 255, 0.06)' }, ticks: { color: '#5a5e7e', font: { size: 11 } } }
        }
      }
    });
  }
}
