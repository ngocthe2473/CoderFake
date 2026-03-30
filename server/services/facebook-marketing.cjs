// ========================================
// Facebook Marketing API Service
// Kéo dữ liệu campaigns + insights thật
// ========================================

const API_VERSION = 'v25.0';
const BASE_URL = `https://graph.facebook.com/${API_VERSION}`;

const TOKEN = process.env.FB_MARKETING_TOKEN || '';
const AD_ACCOUNT_IDS = (process.env.FB_AD_ACCOUNT_IDS || '')
  .split(',')
  .map(id => id.trim())
  .filter(Boolean);

// ── Cache ──
let dataCache = null;
let cacheTimestamp = 0;
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

// ── API Request Helper ──
async function graphAPI(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('access_token', TOKEN);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url.toString());
  const data = await response.json();

  if (data.error) {
    throw new Error(`FB API Error: ${data.error.message} (code: ${data.error.code})`);
  }
  return data;
}

// Paginate to get ALL results
async function graphAPIPaginated(endpoint, params = {}, maxPages = 10) {
  const allData = [];
  let url = `${BASE_URL}${endpoint}`;
  const urlObj = new URL(url);
  urlObj.searchParams.set('access_token', TOKEN);
  urlObj.searchParams.set('limit', '200');
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      urlObj.searchParams.set(key, String(value));
    }
  });

  let nextUrl = urlObj.toString();
  let page = 0;

  while (nextUrl && page < maxPages) {
    const response = await fetch(nextUrl);
    const data = await response.json();

    if (data.error) {
      throw new Error(`FB API Error: ${data.error.message}`);
    }

    allData.push(...(data.data || []));
    nextUrl = data.paging?.next || null;
    page++;
  }

  return allData;
}

// ── Get Ad Accounts info ──
async function getAdAccounts() {
  const accounts = [];
  for (const accountId of AD_ACCOUNT_IDS) {
    try {
      const data = await graphAPI(`/${accountId}`, {
        fields: 'id,name,account_status,currency,timezone_name,amount_spent',
      });
      accounts.push(data);
    } catch (err) {
      console.error(`❌ Failed to fetch account ${accountId}:`, err.message);
    }
  }
  return accounts;
}

// ── Get Campaigns from ALL accounts ──
async function fetchAllCampaigns() {
  const allCampaigns = [];

  for (const accountId of AD_ACCOUNT_IDS) {
    try {
      const campaigns = await graphAPIPaginated(`/${accountId}/campaigns`, {
        fields: 'id,name,status,objective,daily_budget,lifetime_budget,start_time,stop_time,updated_time',
      });

      // Tag each campaign with account info
      campaigns.forEach(c => {
        c._accountId = accountId;
      });

      allCampaigns.push(...campaigns);
    } catch (err) {
      console.error(`❌ Failed to fetch campaigns for ${accountId}:`, err.message);
    }
  }

  return allCampaigns;
}

// ── Get Insights for ALL accounts ──
async function fetchAllInsights(datePreset = 'last_7d') {
  const allInsights = [];

  for (const accountId of AD_ACCOUNT_IDS) {
    try {
      const insights = await graphAPIPaginated(`/${accountId}/insights`, {
        level: 'campaign',
        fields: [
          'campaign_id', 'campaign_name', 'spend', 'impressions', 'reach',
          'clicks', 'cpm', 'cpc', 'ctr', 'frequency',
          'actions', 'cost_per_action_type',
        ].join(','),
        date_preset: datePreset,
      });

      insights.forEach(i => {
        i._accountId = accountId;
      });

      allInsights.push(...insights);
    } catch (err) {
      console.error(`❌ Failed to fetch insights for ${accountId}:`, err.message);
    }
  }

  return allInsights;
}

// ── Parse Campaign Name ──
// Format: COUNTRY/MARKETER/PRODUCT/PAGE_ID/PAGE_NAME/DATE/extra
function parseCampaignName(name) {
  const parts = (name || '').split('/').map(p => p.trim());
  return {
    country: (parts[0] || '').toUpperCase(),
    marketer: parts[1] || '',
    product: parts[2] || '',
    pageId: parts[3] || '',
    pageName: parts[4] || '',
    extra: parts.slice(5).join('/'),
  };
}

// ── Extract action value from actions array ──
function getActionValue(actions, actionType) {
  if (!actions || !Array.isArray(actions)) return 0;
  const action = actions.find(a => a.action_type === actionType);
  return action ? Number(action.value) || 0 : 0;
}

// ── Extract cost per action ──
function getCostPerAction(costPerActionType, actionType) {
  if (!costPerActionType || !Array.isArray(costPerActionType)) return 0;
  const cost = costPerActionType.find(a => a.action_type === actionType);
  return cost ? Number(cost.value) || 0 : 0;
}

// ── Merge campaigns + insights into unified data ──
function mergeData(campaigns, insights) {
  // Create insights lookup by campaign_id
  const insightsMap = {};
  for (const insight of insights) {
    insightsMap[insight.campaign_id] = insight;
  }

  return campaigns.map(campaign => {
    const insight = insightsMap[campaign.id] || {};
    const parsed = parseCampaignName(campaign.name);

    // Extract key metrics from actions
    const messages = getActionValue(insight.actions, 'onsite_conversion.messaging_first_reply');
    const totalMessaging = getActionValue(insight.actions, 'onsite_conversion.total_messaging_connection');
    const comments = getActionValue(insight.actions, 'comment');
    const purchases = getActionValue(insight.actions, 'onsite_conversion.purchase');
    const videoViews = getActionValue(insight.actions, 'video_view');
    const linkClicks = getActionValue(insight.actions, 'link_click');
    const postReactions = getActionValue(insight.actions, 'post_reaction');
    const leads = getActionValue(insight.actions, 'lead');

    const costPerMessage = getCostPerAction(insight.cost_per_action_type, 'onsite_conversion.messaging_first_reply');
    const costPerPurchase = getCostPerAction(insight.cost_per_action_type, 'onsite_conversion.purchase');
    const costPerLead = getCostPerAction(insight.cost_per_action_type, 'lead');

    // Map FB status to our status
    let status = 'preparing';
    switch (campaign.status) {
      case 'ACTIVE': status = 'active'; break;
      case 'PAUSED': status = 'paused'; break;
      case 'DELETED':
      case 'ARCHIVED': status = 'killed'; break;
      default: status = 'preparing';
    }

    return {
      id: campaign.id,
      name: campaign.name,
      status,
      fbStatus: campaign.status,
      objective: campaign.objective,
      dailyBudget: Number(campaign.daily_budget) || 0,
      lifetimeBudget: Number(campaign.lifetime_budget) || 0,
      startTime: campaign.start_time,
      stopTime: campaign.stop_time,
      accountId: campaign._accountId,

      // Parsed name
      country: parsed.country,
      marketer: parsed.marketer,
      product: parsed.product,
      pageId: parsed.pageId,
      pageName: parsed.pageName,

      // Insights
      spend: Number(insight.spend) || 0,
      impressions: Number(insight.impressions) || 0,
      reach: Number(insight.reach) || 0,
      clicks: Number(insight.clicks) || 0,
      cpm: Number(insight.cpm) || 0,
      cpc: Number(insight.cpc) || 0,
      ctr: Number(insight.ctr) || 0,
      frequency: Number(insight.frequency) || 0,

      // Actions
      messages,
      totalMessaging,
      comments,
      purchases,
      videoViews,
      linkClicks,
      postReactions,
      leads,

      // Cost per action
      costPerMessage: Math.round(costPerMessage),
      costPerPurchase: Math.round(costPerPurchase),
      costPerLead: Math.round(costPerLead),

      // Date range
      dateStart: insight.date_start,
      dateStop: insight.date_stop,
    };
  });
}

// ── Main: Get all campaign data (cached) ──
async function getAllCampaignData(datePreset = 'last_7d', forceRefresh = false) {
  // Check cache
  if (!forceRefresh && dataCache && (Date.now() - cacheTimestamp) < CACHE_TTL) {
    return dataCache;
  }

  console.log('📊 Fetching Facebook Marketing data...');
  const startTime = Date.now();

  const [campaigns, insights] = await Promise.all([
    fetchAllCampaigns(),
    fetchAllInsights(datePreset),
  ]);

  const merged = mergeData(campaigns, insights);

  // Sort: active first, then by spend descending
  merged.sort((a, b) => {
    if (a.status === 'active' && b.status !== 'active') return -1;
    if (a.status !== 'active' && b.status === 'active') return 1;
    return b.spend - a.spend;
  });

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`✅ Loaded ${campaigns.length} campaigns + ${insights.length} insights in ${elapsed}s`);

  dataCache = {
    campaigns: merged,
    accounts: AD_ACCOUNT_IDS,
    totalCampaigns: campaigns.length,
    totalWithInsights: insights.length,
    datePreset,
    fetchedAt: new Date().toISOString(),
  };
  cacheTimestamp = Date.now();

  return dataCache;
}

// ── Check API status ──
function getStatus() {
  return {
    hasToken: !!TOKEN,
    accountCount: AD_ACCOUNT_IDS.length,
    accounts: AD_ACCOUNT_IDS,
    cacheAge: dataCache ? Math.round((Date.now() - cacheTimestamp) / 1000) : null,
    lastFetch: dataCache?.fetchedAt || null,
  };
}

// Clear cache
function clearCache() {
  dataCache = null;
  cacheTimestamp = 0;
}

module.exports = {
  getAllCampaignData,
  getAdAccounts,
  getStatus,
  clearCache,
};
