// ========================================
// Pancake POS API Service – Multi-Shop Support
// ========================================

const BASE_URL = process.env.PANCAKE_POS_BASE_URL || 'https://pos.pages.fm/api/v1';

// Parse multiple API keys (comma-separated)
const API_KEYS = (process.env.PANCAKE_POS_API_KEYS || process.env.PANCAKE_POS_API_KEY || '').split(',').map(k => k.trim()).filter(Boolean);

// shopId → apiKey mapping (populated on first getShops call)
let shopKeyMap = {};
let allShopsCache = null;

async function apiRequest(endpoint, params = {}, apiKey) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', apiKey);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Pancake API Error: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

// Resolve API key for a shop
function getApiKey(shopId) {
  const key = shopKeyMap[String(shopId)];
  if (key) return key;
  // Fallback to first key if not mapped
  if (API_KEYS.length > 0) return API_KEYS[0];
  throw new Error('No API key configured');
}

// Get all shops from ALL API keys
async function getShops() {
  if (allShopsCache) return allShopsCache;

  const allShops = [];
  for (const apiKey of API_KEYS) {
    try {
      const data = await apiRequest('/shops', {}, apiKey);
      const shops = data.shops || [];
      shops.forEach(shop => {
        shopKeyMap[String(shop.id)] = apiKey;
        allShops.push(shop);
      });
    } catch (err) {
      console.error(`Failed to fetch shops for key ${apiKey.substring(0, 8)}...:`, err.message);
    }
  }
  allShopsCache = allShops;

  // Log discovered shops
  console.log(`📍 Discovered ${allShops.length} shop(s):`);
  allShops.forEach(s => console.log(`   • ${s.name} (ID: ${s.id})`));

  return allShops;
}

// Clear cache (for when shops need re-discovery)
function clearShopCache() {
  allShopsCache = null;
  shopKeyMap = {};
}

// Get orders for a shop
async function getOrders(shopId, params = {}) {
  const apiKey = getApiKey(shopId);
  const { page = 1, pageSize = 20, status, fromDate, toDate, marketerId, pageId } = params;
  const queryParams = { page, page_size: pageSize };
  if (status) queryParams.status = status;
  if (fromDate) queryParams.from_date = fromDate;
  if (toDate) queryParams.to_date = toDate;
  if (marketerId) queryParams.marketer_id = marketerId;
  if (pageId) queryParams.page_id = pageId;

  const data = await apiRequest(`/shops/${shopId}/orders`, queryParams, apiKey);
  return {
    orders: (data.data || []).map(formatOrder),
    pagination: {
      page: data.page_number,
      pageSize: data.page_size,
      totalEntries: data.total_entries,
      totalPages: data.total_pages,
    },
    aggs: data.aggs,
  };
}

// Get marketer stats — aggregates from orders since API filter is unreliable
async function getMarketerStats(shopId) {
  const apiKey = getApiKey(shopId);
  const today = new Date().toISOString().split('T')[0];

  const allOrders = [];
  let page = 1;
  let totalPages = 1;
  do {
    const data = await apiRequest(`/shops/${shopId}/orders`, {
      page,
      page_size: 100,
      from_date: today,
      to_date: today,
    }, apiKey);
    allOrders.push(...(data.data || []));
    totalPages = data.total_pages || 1;
    page++;
  } while (page <= totalPages && page <= 10);

  const marketers = {};
  allOrders.forEach(o => {
    const mk = o.marketer;
    if (!mk?.id) return;
    if (!marketers[mk.id]) {
      marketers[mk.id] = {
        id: mk.id,
        name: mk.name,
        email: mk.email,
        avatar: mk.avatar_url,
        todayOrders: 0,
        todayCOD: 0,
        pages: {},
      };
    }
    const m = marketers[mk.id];
    m.todayOrders++;
    m.todayCOD += o.cod || 0;
    const pageId = o.page_id;
    const pageName = o.page_name || o.page?.name || 'Unknown';
    if (pageId && !m.pages[pageId]) {
      m.pages[pageId] = { id: pageId, name: pageName, orderCount: 0, cod: 0 };
    }
    if (pageId) {
      m.pages[pageId].orderCount++;
      m.pages[pageId].cod += o.cod || 0;
    }
  });

  return Object.values(marketers).map(m => ({
    ...m,
    pages: Object.values(m.pages).sort((a, b) => b.orderCount - a.orderCount),
  })).sort((a, b) => b.todayOrders - a.todayOrders);
}

// Get pages for a shop
async function getPages(shopId) {
  const apiKey = getApiKey(shopId);
  try {
    const data = await apiRequest(`/shops/${shopId}/pages`, {}, apiKey);
    return (data.data || data.pages || data || []).map(p => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar_url || p.picture,
    }));
  } catch (err) {
    return [];
  }
}

// Get single order detail
async function getOrderDetail(shopId, orderId) {
  const apiKey = getApiKey(shopId);
  const data = await apiRequest(`/shops/${shopId}/orders/${orderId}`, {}, apiKey);
  return formatOrder(data.data || data);
}

// Get products for a shop
async function getProducts(shopId, params = {}) {
  const apiKey = getApiKey(shopId);
  const { page = 1, pageSize = 30 } = params;
  const data = await apiRequest(`/shops/${shopId}/products`, { page, page_size: pageSize }, apiKey);
  return {
    products: (data.data || []).map(formatProduct),
    pagination: {
      page: data.page_number,
      pageSize: data.page_size,
      totalEntries: data.total_entries,
      totalPages: data.total_pages,
    },
  };
}

function formatProduct(p) {
  const variation = p.variations?.[0] || {};
  const warehouses = variation.variations_warehouses || [];
  const totalRemaining = warehouses.reduce((sum, w) => sum + (w.remain_quantity || 0), 0);
  const totalCanSell = warehouses.reduce((sum, w) => sum + (w.can_sell_quantity || 0), 0);
  const image = variation.images?.[0] || p.image || null;

  return {
    id: p.id,
    name: p.name,
    sku: p.custom_id || variation.display_id || '',
    category: p.categories?.[0]?.name || '',
    image,
    totalRemaining,
    totalCanSell,
    retailPrice: variation.retail_price || 0,
    isPublished: p.is_published,
    createdAt: p.inserted_at,
    variationsCount: p.variations?.length || 0,
  };
}

// Get ALL orders with accurate client-side filtering
async function getAllOrders(shopId, params = {}) {
  const apiKey = getApiKey(shopId);
  const { page = 1, pageSize = 20, status, fromDate, toDate, marketerId, pageId } = params;

  const allRawOrders = [];
  let apiPage = 1;
  let apiTotalPages = 1;
  const apiPageSize = 100;
  const maxPages = 20;

  const apiParams = {};
  if (fromDate) apiParams.from_date = fromDate;
  if (toDate) apiParams.to_date = toDate;

  do {
    const data = await apiRequest(`/shops/${shopId}/orders`, {
      page: apiPage,
      page_size: apiPageSize,
      ...apiParams,
    }, apiKey);
    allRawOrders.push(...(data.data || []));
    apiTotalPages = data.total_pages || 1;
    apiPage++;
  } while (apiPage <= apiTotalPages && apiPage <= maxPages);

  let filtered = allRawOrders;
  if (marketerId) {
    filtered = filtered.filter(o => o.marketer && String(o.marketer.id) === String(marketerId));
  }
  if (pageId) {
    filtered = filtered.filter(o => String(o.page_id) === String(pageId));
  }
  if (status) {
    filtered = filtered.filter(o => String(o.status) === String(status));
  }

  const statusBuckets = {};
  const currencyBuckets = {};
  filtered.forEach(o => {
    const s = String(o.status);
    if (!statusBuckets[s]) statusBuckets[s] = { key: s, doc_count: 0 };
    statusBuckets[s].doc_count++;
    const cur = o.order_currency || 'SAR';
    if (!currencyBuckets[cur]) currencyBuckets[cur] = { key: cur, doc_count: 0, cod: { value: 0 } };
    currencyBuckets[cur].doc_count++;
    currencyBuckets[cur].cod.value += o.cod || 0;
  });

  const aggs = {
    status: { buckets: Object.values(statusBuckets) },
    order_currency: { buckets: Object.values(currencyBuckets) },
  };

  const totalEntries = filtered.length;
  const computedTotalPages = Math.ceil(totalEntries / pageSize) || 1;
  const start = (page - 1) * pageSize;
  const pageOrders = filtered.slice(start, start + pageSize);

  return {
    orders: pageOrders.map(formatOrder),
    pagination: { page, pageSize, totalEntries, totalPages: computedTotalPages },
    aggs,
  };
}

// Get sales analytics
async function getSalesAnalytics(shopId, params = {}) {
  const apiKey = getApiKey(shopId);
  const { fromDate, toDate } = params;
  const queryParams = {};
  if (fromDate) queryParams.from_date = fromDate;
  if (toDate) queryParams.to_date = toDate;
  const data = await apiRequest(`/shops/${shopId}/analytics/sale`, queryParams, apiKey);
  return data;
}

// Get customers
async function getCustomers(shopId, params = {}) {
  const apiKey = getApiKey(shopId);
  const { page = 1, pageSize = 20 } = params;
  const data = await apiRequest(`/shops/${shopId}/customers`, { page, page_size: pageSize }, apiKey);
  return {
    customers: data.data || [],
    pagination: {
      page: data.page_number,
      pageSize: data.page_size,
      totalEntries: data.total_entries,
      totalPages: data.total_pages,
    },
  };
}

// Format order data
function formatOrder(o) {
  return {
    id: o.id,
    code: o.system_id || o.id,
    status: o.status,
    statusName: o.status_name || getStatusName(o.status),
    customer: {
      name: o.bill_full_name || o.customer?.name || '',
      phone: o.bill_phone_number || o.customer?.phone_number || '',
      email: o.bill_email || '',
    },
    shippingAddress: o.shipping_address ? {
      province: o.shipping_address.province_name || '',
      address: o.shipping_address.full_address || '',
    } : null,
    items: (o.items || []).map(item => ({
      id: item.id,
      name: item.product_name || item.name,
      quantity: item.quantity,
      price: item.price,
      total: item.total_price || (item.price * item.quantity),
      image: item.images?.[0] || null,
    })),
    itemsCount: o.items_length || o.items?.length || 0,
    totalQuantity: o.total_quantity || 0,
    totalPrice: o.total_price || 0,
    totalDiscount: o.total_discount || 0,
    shippingFee: o.shipping_fee || 0,
    cod: o.cod || 0,
    prepaid: o.prepaid || 0,
    currency: o.order_currency || 'SAR',
    note: o.note || '',
    source: o.order_sources_name || 'Facebook',
    adsSource: o.ads_source || '',
    adId: o.ad_id || '',
    utmSource: o.p_utm_source || '',
    utmCampaign: o.p_utm_campaign || '',
    utmMedium: o.p_utm_medium || '',
    page: o.page ? { id: o.page.id, name: o.page.name } : null,
    marketer: o.marketer?.name || '',
    tags: o.tags || [],
    createdAt: o.inserted_at,
    updatedAt: o.updated_at,
    shopId: o.shop_id,
  };
}

function getStatusName(status) {
  const statusMap = {
    0: 'Mới',
    1: 'Mới',
    2: 'Cần xử lý',
    3: 'Đã xác nhận',
    4: 'Chờ giao',
    5: 'Đang giao',
    6: 'Đã giao',
    7: 'Hoàn hàng',
    8: 'Đã hủy',
    11: 'Trả hàng',
    13: 'Thất bại',
    16: 'COD chờ đối soát',
    20: 'Đã order',
  };
  return statusMap[status] || `Status ${status}`;
}

function parseStatusPipeline(aggs) {
  if (!aggs?.status?.buckets) return {};
  const pipeline = {};
  aggs.status.buckets.forEach(b => {
    pipeline[b.key] = b.doc_count;
  });
  return pipeline;
}

// Get ALL products (multi-page fetch)
async function getAllProducts(shopId) {
  const apiKey = getApiKey(shopId);
  const allProducts = [];
  let page = 1;
  let totalPages = 1;
  const pageSize = 100;

  do {
    const data = await apiRequest(`/shops/${shopId}/products`, { page, page_size: pageSize }, apiKey);
    allProducts.push(...(data.data || []).map(formatProduct));
    totalPages = data.total_pages || 1;
    page++;
  } while (page <= totalPages && page <= 20);

  return allProducts;
}

// Get warehouses for a shop
async function getWarehouses(shopId) {
  const apiKey = getApiKey(shopId);
  const data = await apiRequest(`/shops/${shopId}/warehouses`, {}, apiKey);
  return data.data || [];
}

module.exports = {
  getShops,
  getOrders,
  getAllOrders,
  getOrderDetail,
  getProducts,
  getAllProducts,
  getSalesAnalytics,
  getCustomers,
  getMarketerStats,
  getPages,
  getWarehouses,
  parseStatusPipeline,
  clearShopCache,
};
