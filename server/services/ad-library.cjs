// ========================================
// Facebook Ad Library API Service
// + Creative Media Extraction
// ========================================

const API_VERSION = 'v21.0';
const BASE_URL = `https://graph.facebook.com/${API_VERSION}/ads_archive`;

// Available fields from Ad Library API
const DEFAULT_FIELDS = [
  'id',
  'ad_creation_time',
  'ad_delivery_start_time',
  'ad_delivery_stop_time',
  'ad_creative_bodies',
  'ad_creative_link_captions',
  'ad_creative_link_titles',
  'ad_creative_link_descriptions',
  'ad_snapshot_url',
  'page_id',
  'page_name',
  'publisher_platforms',
  'languages',
  'estimated_audience_size',
  'bylines',
].join(',');

// ── Creative URL Cache (in-memory, avoids re-fetching) ──
const creativeCache = new Map();
const CACHE_TTL = 3600 * 1000; // 1 hour

/**
 * Get page profile picture URL from Graph API
 * Since render_ad pages are JS-rendered SPAs, we can't extract creative media statically.
 * Instead, use the page profile picture as the card thumbnail.
 */
function getPagePictureUrl(pageId) {
  if (!pageId) return null;
  // This URL redirects to the actual image - works without authentication
  return `https://graph.facebook.com/${pageId}/picture?type=large&width=400&height=400`;
}

/**
 * Build a direct "open creative" URL for the ad
 * The ad_snapshot_url works when opened directly in browser (JS renders the creative)
 */
function getCreativeViewUrl(ad) {
  return ad.adSnapshotUrl || `https://www.facebook.com/ads/library/?id=${ad.libraryId}`;
}

/**
 * Enrich ads with page profile picture URLs (no network calls needed)
 */
function enrichAdsWithPagePictures(ads) {
  for (const ad of ads) {
    ad.pageProfilePic = getPagePictureUrl(ad.pageId);
  }
  return ads;
}

/**
 * Search Facebook Ad Library
 */
async function searchAds(params) {
  const accessToken = process.env.FB_AD_LIBRARY_TOKEN;
  if (!accessToken) {
    throw new Error('FB_AD_LIBRARY_TOKEN not configured in .env');
  }

  const queryParams = new URLSearchParams({
    access_token: accessToken,
    search_terms: params.searchTerms || '',
    ad_reached_countries: `["${(params.country || 'PH').toUpperCase()}"]`,
    ad_active_status: params.activeStatus || 'ACTIVE',
    ad_type: 'ALL',
    search_type: 'KEYWORD_UNORDERED',
    media_type: params.mediaType || 'ALL',
    fields: DEFAULT_FIELDS,
    limit: String(Math.min(params.limit || 25, 50)),
  });

  if (params.platforms) {
    queryParams.set('publisher_platforms', `["${params.platforms.split(',').join('","')}"]`);
  }
  if (params.after) {
    queryParams.set('after', params.after);
  }
  if (params.dateMin) {
    queryParams.set('ad_delivery_date_min', params.dateMin);
  }
  if (params.dateMax) {
    queryParams.set('ad_delivery_date_max', params.dateMax);
  }
  if (params.pageIds) {
    queryParams.set('search_page_ids', params.pageIds);
    queryParams.delete('search_terms');
  }

  const url = `${BASE_URL}?${queryParams.toString()}`;
  console.log(`🔍 Ad Library API: searching "${params.searchTerms}" in ${params.country}...`);

  const response = await fetch(url);
  const data = await response.json();

  if (data.error) {
    console.error('❌ Ad Library API Error:', data.error.message);
    throw new Error(`Ad Library API: ${data.error.message}`);
  }

  // Transform API response to our app format
  let ads = (data.data || []).map((ad, index) => transformAd(ad, index, params.country));
  
  // Enrich with page profile pictures (instant, no network calls)
  ads = enrichAdsWithPagePictures(ads);

  console.log(`✅ Ad Library API: found ${ads.length} ads`);

  return {
    ads,
    paging: data.paging || {},
    totalEstimate: ads.length,
  };
}

/**
 * Transform Facebook API ad object to our app format
 */
function transformAd(ad, index, country) {
  const startDate = ad.ad_delivery_start_time || ad.ad_creation_time || '';
  const daysRunning = startDate ? Math.floor((Date.now() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) : 0;
  
  const platformMap = {
    'facebook': 'fb',
    'instagram': 'ig',
    'messenger': 'messenger',
    'audience_network': 'an',
    'threads': 'threads',
  };
  const platforms = (ad.publisher_platforms || []).map(p => platformMap[p] || p);

  const adBodies = ad.ad_creative_bodies || [];
  const adCopy = adBodies.length > 0 ? adBodies[0] : '';

  let status = 'new';
  if (daysRunning >= 365) status = 'winning';
  else if (daysRunning >= 60) status = 'winning';
  else if (daysRunning >= 30) status = 'researching';
  else if (daysRunning >= 7) status = 'tested';

  let adFormat = 'image';
  const linkTitles = ad.ad_creative_link_titles || [];
  const linkCaptions = ad.ad_creative_link_captions || [];
  const linkDescs = ad.ad_creative_link_descriptions || [];
  if (adBodies.length > 2 || linkTitles.length > 2) adFormat = 'carousel';
  else if (ad.ad_snapshot_url && (ad.ad_snapshot_url.includes('video') || ad.ad_snapshot_url.includes('reel'))) adFormat = 'video';
  
  const versions = adBodies.length > 1;

  const copyLower = (adCopy + ' ' + (linkTitles[0]||'') + ' ' + (linkCaptions[0]||'')).toLowerCase();
  let category = 'Auto';
  const cosKeywords = ['beauty','cosmetic','skin','cream','serum','makeup','glow','collagen','hair','nail','lash','lip','face','بشرة','جمال','تجميل','كريم','moistur','lotion','cleanser','toner','sunscreen','spf','retinol','vitamin c'];
  const jewKeywords = ['jewelry','jewel','gold','diamond','ring','necklace','bracelet','earring','silver','مجوهرات','ذهب','خاتم','قلادة','pendant','charm','chain','watch'];
  if (cosKeywords.some(k => copyLower.includes(k))) category = 'Cosmetics';
  else if (jewKeywords.some(k => copyLower.includes(k))) category = 'Jewelry';

  const thumbMap = { Cosmetics: '💄', Jewelry: '💎', Auto: '📢' };
  const thumbnail = thumbMap[category] || '📢';

  const countryNames = {
    'PH': 'Philippines', 'SA': 'Saudi Arabia', 'AE': 'UAE',
    'OM': 'Oman', 'KW': 'Kuwait', 'QA': 'Qatar', 'BH': 'Bahrain',
    'VN': 'Vietnam', 'US': 'United States', 'TH': 'Thailand',
  };

  return {
    id: ad.id || `api-${index}`,
    pageName: ad.page_name || 'Unknown Page',
    pageId: ad.page_id || '',
    libraryId: ad.id || '',
    category,
    status,
    adFormat,
    adCopy: adCopy.substring(0, 500),
    daysRunning,
    likes: 0,
    comments: 0,
    shares: 0,
    country: countryNames[(country || 'PH').toUpperCase()] || country,
    platforms,
    startDate: startDate ? startDate.split('T')[0] : '',
    stopDate: ad.ad_delivery_stop_time ? ad.ad_delivery_stop_time.split('T')[0] : null,
    isActive: !ad.ad_delivery_stop_time,
    versions,
    adSnapshotUrl: ad.ad_snapshot_url || '',
    languages: ad.languages || [],
    bylines: ad.bylines || '',
    linkCaption: (linkCaptions)[0] || '',
    linkTitle: (linkTitles)[0] || '',
    linkDescription: (linkDescs)[0] || '',
    thumbnail,
    notes: '',
    source: 'api',
    allBodies: (ad.ad_creative_bodies || []).map(b => b.substring(0, 500)),
    allLinkTitles: linkTitles,
    allLinkCaptions: linkCaptions,
    // Page profile picture (enriched by enrichAdsWithPagePictures)
    pageProfilePic: null,
  };
}

/**
 * Get available country list for the UI
 */
function getCountryOptions() {
  return [
    { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
    { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' },
    { code: 'AE', name: 'UAE', flag: '🇦🇪' },
    { code: 'OM', name: 'Oman', flag: '🇴🇲' },
    { code: 'KW', name: 'Kuwait', flag: '🇰🇼' },
    { code: 'QA', name: 'Qatar', flag: '🇶🇦' },
    { code: 'BH', name: 'Bahrain', flag: '🇧🇭' },
    { code: 'VN', name: 'Vietnam', flag: '🇻🇳' },
    { code: 'TH', name: 'Thailand', flag: '🇹🇭' },
    { code: 'US', name: 'United States', flag: '🇺🇸' },
  ];
}

module.exports = { searchAds, getCountryOptions, getPagePictureUrl };
