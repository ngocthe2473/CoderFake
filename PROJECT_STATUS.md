# 📋 MKT PLATFORM — PROJECT STATUS & CONTINUITY DOC
> **Cập nhật lần cuối:** 28/03/2026 19:00 (GMT+7)  
> **Đọc file này đầu tiên khi bắt đầu phiên làm việc mới**

/start-session

---

## 🏗️ KIẾN TRÚC HỆ THỐNG

### Tech Stack
- **Frontend:** Vite 8 + Vanilla JS + Chart.js (SPA, hash-based routing)
- **Backend:** Node.js + Express 5 (CommonJS `.cjs`)
- **Bot:** whatsapp-web.js (QR auth, Puppeteer-based)
- **CSS:** Vanilla CSS, dark glassmorphism design system (Inter font)
- **API bên ngoài:** Facebook Ad Library API, Pancake POS API

### Cách chạy
```bash
# Terminal 1 — Frontend
npm run dev          # → http://localhost:5173

# Terminal 2 — Backend  
npm run server       # → http://localhost:3001
```
Vite proxy config (`vite.config.js`) forward `/api/*` → `localhost:3001`

---

## 📁 CẤU TRÚC FILE

```
MARKETING/
├── .env                    # API keys (POS, WhatsApp, FB Ad Library)
├── package.json            # Dependencies: vite, express, chart.js, whatsapp-web.js
├── vite.config.js          # Vite config + API proxy
├── index.html              # Entry HTML
│
├── src/
│   ├── main.js             # Router, sidebar, header, shop selector
│   ├── styles/
│   │   └── index.css       # ~4500 dòng, design system hoàn chỉnh
│   ├── data/
│   │   └── demo-data.js    # Demo data, spy keywords, scoring criteria
│   ├── components/
│   │   └── header.js       # Header + shop dropdown
│   └── pages/
│       ├── dashboard.js        # Tổng quan KPI, ROAS trend, CPC chart
│       ├── spy-center.js       # ★ SPY ADS CENTER (54KB, file lớn nhất)
│       ├── campaign-care.js    # Quản lý campaign
│       ├── content-studio.js   # Content creation
│       ├── chatbot-scripts.js  # Chatbot templates
│       ├── ads-manager.js      # Ads management
│       ├── pos-orders.js       # POS orders từ Pancake
│       └── stock-alerts.js     # Cảnh báo tồn kho
│
└── server/
    ├── index.cjs               # Express server entry, mount routes
    ├── config/
    │   └── shops.cjs           # Shop definitions (4 shops: SA, UAE, OM, KW)
    ├── routes/
    │   ├── spy-ads.cjs         # /api/spy-ads/* (search, proxy, countries, status)
    │   ├── alerts.cjs          # /api/alerts/* (low-stock alerts)
    │   ├── pos.cjs             # /api/pos/* (orders from Pancake)
    │   └── whatsapp.cjs        # /api/whatsapp/* (bot status)
    └── services/
        ├── ad-library.cjs      # Facebook Ad Library API integration
        ├── pancake-pos.cjs     # Pancake POS API integration (4 shops)
        └── whatsapp.cjs        # WhatsApp bot (23KB, auto alerts)
```

---

## 🔑 CẤU HÌNH API (`.env`)

| Key | Mô tả | Trạng thái |
|-----|--------|-----------|
| `PANCAKE_POS_API_KEYS` | 4 API keys cho 4 shop POS | ✅ Hoạt động |
| `FB_AD_LIBRARY_TOKEN` | Facebook Ad Library token | ✅ Mới cập nhật 28/03 |
| `WHATSAPP_PHONE_ID` | WhatsApp Cloud API | ❌ Chưa cấu hình (dùng web.js) |
| `PORT` | Server port | 3001 |

> ⚠️ **FB Token hết hạn mỗi ~1-2 giờ.** Khi gặp lỗi "Session expired", cần lấy token mới tại:
> https://developers.facebook.com/tools/explorer/

---

## ✅ TÍNH NĂNG ĐÃ HOÀN THÀNH

### 1. Dashboard (`dashboard.js`)
- KPI cards: Total Campaigns, Active, ROAS, Spend, Revenue
- ROAS Trend 7 ngày (Chart.js line chart)
- CPC by Shop (bar chart)
- Top campaigns by ROAS table

### 2. Spy Ads Center (`spy-center.js`) — ★ CORE FEATURE
**4 Tabs:**
- **Spy Search:** Thanh tìm kiếm kiểu FB Ad Library (country, media type, keyword input, status filter)
- **Product Scoring:** Ma trận đánh giá sản phẩm (checklist criteria, quadrant system)
- **Watchlist:** Lưu ads để theo dõi (localStorage)
- **Cross-Market:** Phân tích đa thị trường

**API Integration:**
- `GET /api/spy-ads/search` — Tìm kiếm Facebook Ad Library (hỗ trợ `mediaType`: ALL/VIDEO/IMAGE)
- `GET /api/spy-ads/proxy-media` — Proxy media URL bypass CORS
- `GET /api/spy-ads/proxy` — Proxy HTML bypass X-Frame-Options
- `GET /api/spy-ads/countries` — Danh sách quốc gia
- `GET /api/spy-ads/status` — Kiểm tra cấu hình API

**Creative Preview:**
- Dùng `graph.facebook.com/{pageId}/picture` làm thumbnail (vì `render_ad` page là JS-rendered SPA, không parse được)
- Proxy qua `/api/spy-ads/proxy-media` để bypass CORS
- Overlay CTA "Xem quảng cáo gốc" → mở snapshot URL trên tab mới
- Badge hiển thị format (📷 image, 🎬 video, 🎠 carousel)

**PDF Export:**
- Nút "📄 Xuất PDF" trên filter bar
- Tạo HTML report đẹp (white bg, KPIs, table 30 ads) → `window.print()`

**Keyword System:**
- `spyKeywords` trong `demo-data.js`: 25+ keywords đa ngôn ngữ (VN, EN, AR, TH)
- Quick-fill chips trên search bar
- Auto-search khi click chip

### 3. POS Orders (`pos-orders.js`)
- Lấy đơn hàng từ 4 shop Pancake POS
- Filter theo marketer, shop, ngày, page
- Tính CPA, daily sales velocity

### 4. Stock Alerts (`stock-alerts.js`)
- Cảnh báo tồn kho thấp
- Threshold tùy chỉnh
- Gửi qua WhatsApp

### 5. WhatsApp Bot (`whatsapp.cjs`)
- Auth QR code (whatsapp-web.js + Puppeteer)
- Auto scheduled alerts: 8h & 17h (Asia/Ho_Chi_Minh)
- Commands: `help`, `stock`, `report`, `spy`
- Gửi restock alerts cho team (3 members)
- `unhandledRejection` handler để tránh crash

### 6. Campaign Care, Content Studio, Chatbot Scripts, Ads Manager
- UI cơ bản đã có
- Chức năng demo/placeholder

---

## 🔧 ĐANG LÀM DỞ / CẦN LÀM TIẾP

### Ưu tiên cao
1. **WhatsApp Alert cho Winning Ads** — Tự động thông báo khi phát hiện winning ad mới
   - Thêm `sendWinningAdAlert(ad)` trong `whatsapp.cjs`
   - Thêm `checkNewWinningAds()` — compare với cache
   - Tích hợp vào `startScheduledAlerts()` (thêm lịch check lúc 10h VN)
   - Thêm `POST /api/spy-ads/alert-test` cho test thủ công
   - Gửi cho tất cả TEAM_MEMBERS

### Ưu tiên trung bình
2. **Creative Preview nâng cao** — Nếu cần xem video/image thực:
   - Option A: Dùng Puppeteer headless browser để render `render_ad` page → screenshot
   - Option B: Tích hợp Facebook Marketing API để lấy ad_creative images
   
3. **Fix WhatsApp init warning** — `Cannot read properties of undefined (reading 'catch')`
   - Lỗi ở `whatsapp.cjs` khi init lần đầu, không ảnh hưởng chức năng

### Ưu tiên thấp
4. **Content Studio** — Tích hợp AI để tạo content
5. **Ads Manager** — Sync với Facebook Ads API
6. **Campaign Care** — Tự động theo dõi và điều chỉnh campaigns

---

## 🗂️ DỮ LIỆU & STATE

### LocalStorage keys (Frontend)
- `spyWatchlist` — Danh sách ads đã lưu
- `spyScoredProducts` — Sản phẩm đã đánh giá
- `mktShopId` — Shop đang chọn

### In-memory cache (Backend)
- `creativeCache` (Map) — Cache page profile picture URLs (TTL: 1h)

### 4 Shops POS
| ID | Tên | Quốc gia |
|----|-----|----------|
| 1328205216 | SAUDI | Ả Rập Xê Út |
| 1635200759 | UAE | Ả Rập Thống nhất |
| 1942200986 | OMAN | Ô Man |
| 1328205226 | KUWAIT | Cô oét |

### WhatsApp Team Members
- Chu Thúy: 84974031550
- Ngọc Thế: 84868989927  
- Thúy Mai: 84326858621

---

## ⚠️ LƯU Ý KỸ THUẬT QUAN TRỌNG

1. **FB Token expiry:** Token Ad Library hết hạn nhanh (~1-2h). Khi thấy lỗi "Session expired" → cần user cung cấp token mới.

2. **render_ad là JS SPA:** Facebook `render_ad` pages không chứa media trong HTML tĩnh. Mọi nội dung creative được render bởi JavaScript. Hiện tại dùng page profile picture làm fallback.

3. **WhatsApp QR auth:** Bot dùng `.wwebjs_auth/` folder để lưu session. Nếu bị logout → cần scan QR lại. File cache `.wwebjs_cache/` khá nặng.

4. **Vite proxy:** Tất cả `/api/*` requests từ frontend được proxy qua Vite → `localhost:3001`. Không cần CORS config cho dev.

5. **CSS file lớn:** `index.css` ~4500 dòng. Tìm section bằng comment headers `/* ═══ ... ═══ */`.

6. **spy-center.js là file lớn nhất:** ~54KB, chứa 4 tabs + API + rendering. Cẩn thận khi edit.

---

## 📊 DESIGN SYSTEM

### Theme: Dark Glassmorphism
- **Background:** `#06081a` (primary), `#0d1025` (secondary)
- **Accent:** `#6366f1` (indigo), `#a78bfa` (violet), `#22d3ee` (cyan)
- **Cards:** `rgba(16,20,50,0.7)` với backdrop-filter blur
- **Font:** Inter (Google Fonts)
- **Border:** `rgba(99,115,255,0.12)`

### Key CSS Class Prefixes
- `.spy-*` — Spy Ads Center (search, cards, modals)
- `.fbl-*` — FB Library Card Design (card, header, meta, creative, footer)
- `.stat-card*` — KPI stat cards
- `.nav-*` — Sidebar navigation

---

## 🔄 LỊCH SỬ PHIÊN LÀM VIỆC

### 28/03/2026 (Phiên hiện tại)
- ✅ Cập nhật FB Ad Library API token mới
- ✅ Fix Creative Preview: bỏ iframe bị block → dùng page profile picture
- ✅ Thêm PDF/Report export
- ✅ Thêm Lightbox full-size viewer
- ✅ Thêm proxy-media endpoint (bypass CORS)
- ✅ Redesign thanh tìm kiếm kiểu FB Ad Library (country, media type filter, keyword input, status filter, suggestion chips)
- ✅ Thêm `mediaType` parameter cho API (VIDEO/IMAGE/ALL)

### 27/03/2026
- ✅ Premium card design (FBL style)
- ✅ Proxy endpoint cho ad snapshots
- ✅ Fix WhatsApp crash (unhandledRejection handler)
- ✅ Multi-language keyword system

### 26/03/2026
- ✅ WhatsApp bot integration (QR auth)
- ✅ Stock alerts qua WhatsApp
- ✅ Multi-shop POS integration

### 25/03/2026
- ✅ Market segmentation (4 countries, 3 niches)
- ✅ Inventory dashboard per market

### 24/03/2026
- ✅ Initial dashboard + Overview page
- ✅ Frontend architecture setup
- ✅ GitHub push
