// ========================================
// Spy Ads API Routes – Facebook Ad Library
// + Creative Media Extraction + PDF Export
// ========================================

const express = require('express');
const router = express.Router();
const { searchAds, getCountryOptions } = require('../services/ad-library.cjs');

/**
 * GET /api/spy-ads/search
 * Search Facebook Ad Library
 */
router.get('/search', async (req, res) => {
  try {
    const {
      q = '',
      country = 'PH',
      status = 'ACTIVE',
      platforms,
      mediaType = 'ALL',
      limit = 25,
      after,
      dateMin,
      dateMax,
      pageIds,
    } = req.query;

    if (!q && !pageIds) {
      return res.status(400).json({ error: 'Cần cung cấp từ khóa tìm kiếm (q) hoặc Page ID (pageIds)' });
    }

    const result = await searchAds({
      searchTerms: q,
      country,
      activeStatus: status,
      platforms,
      mediaType,
      limit: parseInt(limit),
      after,
      dateMin,
      dateMax,
      pageIds,
    });

    res.json({
      success: true,
      query: { q, country, status },
      ...result,
    });
  } catch (err) {
    console.error('❌ Spy Ads search error:', err.message);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * GET /api/spy-ads/countries
 * Get available country list
 */
router.get('/countries', (req, res) => {
  res.json({
    success: true,
    countries: getCountryOptions(),
  });
});

/**
 * GET /api/spy-ads/status
 * Check if Ad Library API is configured
 */
router.get('/status', (req, res) => {
  const hasToken = !!process.env.FB_AD_LIBRARY_TOKEN;
  res.json({
    success: true,
    configured: hasToken,
    message: hasToken
      ? '✅ Facebook Ad Library API đã cấu hình'
      : '⚠️ Chưa cấu hình FB_AD_LIBRARY_TOKEN trong .env',
  });
});

/**
 * GET /api/spy-ads/proxy
 * Proxy Facebook render_ad pages to bypass X-Frame-Options
 * Query params: url (the ad_snapshot_url)
 */
router.get('/proxy', async (req, res) => {
  const { url } = req.query;
  if (!url || !url.includes('facebook.com')) {
    return res.status(400).json({ error: 'Invalid URL' });
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    let html = await response.text();
    html = html.replace('<head>', `<head><base href="https://www.facebook.com/">`);

    res.set({
      'Content-Type': 'text/html; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600',
    });
    res.send(html);
  } catch (err) {
    console.error('❌ Proxy error:', err.message);
    res.status(502).json({ error: 'Failed to fetch ad creative' });
  }
});

/**
 * GET /api/spy-ads/proxy-media
 * Proxy any media URL (images/videos) to bypass CORS for frontend display
 */
router.get('/proxy-media', async (req, res) => {
  const { url } = req.query;
  if (!url) {
    return res.status(400).json({ error: 'URL required' });
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.facebook.com/',
      },
    });

    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    res.set({
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=86400',
    });

    // Stream the response
    const buffer = Buffer.from(await response.arrayBuffer());
    res.send(buffer);
  } catch (err) {
    console.error('❌ Media proxy error:', err.message);
    res.status(502).json({ error: 'Failed to proxy media' });
  }
});

module.exports = router;
