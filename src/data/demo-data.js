// ========================================
// MARKETING AUTOMATION PLATFORM
// Demo Data for Middle East Market
// ========================================

export const shops = [
  { id: 'all', name: 'Tất cả shops', flag: '🌍', country: 'All' },
  { id: 'saudi', name: 'Saudi - Ả Rập Xê Út', flag: '🇸🇦', country: 'Saudi Arabia' },
  { id: 'uae', name: 'UAE - Ả Rập Thống nhất', flag: '🇦🇪', country: 'UAE' },
  { id: 'oman', name: 'OMAN - Ô Man', flag: '🇴🇲', country: 'Oman' },
  { id: 'kuwait', name: 'KUWAIT - Cô oét', flag: '🇰🇼', country: 'Kuwait' },
  { id: 'qatar', name: 'QATAR - Cata', flag: '🇶🇦', country: 'Qatar' },
  { id: 'bahrain', name: 'Bahrain', flag: '🇧🇭', country: 'Bahrain' },
];

export const campaigns = [
  // ── Đang chuẩn bị (Saudi) ──
  { id: 1, name: 'SAUDI/N.THE/xà phòng trắng da/103260084660', shopId: 'saudi', status: 'preparing', dailyBudget: 0, totalSpend: 0, results: 0, revenue: 0, messages: 0, costPerMessage: 0, comments: 0, cpc: 0, cpm: 0, ctr: 0, cpa: 0, roas: 0, frequency: 0, aiRecommendation: null, startDate: '2026-03-20', currency: 'VND' },
  { id: 2, name: 'SAUDI/N.THE/dưỡng da/106773426308427/Au', shopId: 'saudi', status: 'preparing', dailyBudget: 0, totalSpend: 0, results: 0, revenue: 0, messages: 0, costPerMessage: 0, comments: 0, cpc: 0, cpm: 0, ctr: 0, cpa: 0, roas: 0, frequency: 0, aiRecommendation: null, startDate: '2026-03-17', currency: 'VND' },
  { id: 3, name: 'SAUDI/N.THE/chong lao hoa/968173493038269', shopId: 'saudi', status: 'preparing', dailyBudget: 0, totalSpend: 0, results: 0, revenue: 0, messages: 0, costPerMessage: 0, comments: 0, cpc: 0, cpm: 0, ctr: 0, cpa: 0, roas: 0, frequency: 0, aiRecommendation: null, startDate: '2026-01-27', currency: 'VND' },
  { id: 4, name: 'SAUDI/N.THE/Trị thâm mắt/883942821478299', shopId: 'saudi', status: 'preparing', dailyBudget: 0, totalSpend: 0, results: 0, revenue: 0, messages: 0, costPerMessage: 0, comments: 0, cpc: 0, cpm: 0, ctr: 0, cpa: 0, roas: 0, frequency: 0, aiRecommendation: null, startDate: '2026-01-21', currency: 'VND' },
  { id: 5, name: 'SAUDI/N.THE/Kem dưỡng da/104594918860223/Test', shopId: 'saudi', status: 'preparing', dailyBudget: 0, totalSpend: 0, results: 0, revenue: 0, messages: 0, costPerMessage: 0, comments: 0, cpc: 0, cpm: 0, ctr: 0, cpa: 0, roas: 0, frequency: 0, aiRecommendation: null, startDate: '2026-03-26', currency: 'VND' },
  { id: 6, name: 'SAUDI/N.THE/Xịt dưỡng tóc/111181869200636', shopId: 'saudi', status: 'preparing', dailyBudget: 0, totalSpend: 0, results: 0, revenue: 0, messages: 0, costPerMessage: 0, comments: 0, cpc: 0, cpm: 0, ctr: 0, cpa: 0, roas: 0, frequency: 0, aiRecommendation: null, startDate: '2026-03-27', currency: 'VND' },

  // ── Đang hoạt động ──
  { id: 7, name: 'OMAN/N.THE/chuốt mi/995851666942405/Sun', shopId: 'oman', status: 'active', dailyBudget: 0, totalSpend: 17613, results: 0, revenue: 0, messages: 0, costPerMessage: 0, comments: 0, cpc: 0, cpm: 46228, ctr: 0, cpa: 0, roas: 0, frequency: 0, aiRecommendation: 'optimize', startDate: '2026-02-06', currency: 'VND' },
  { id: 8, name: 'KUWAIT/N.THE/snail trắng tặng/105469180105', shopId: 'kuwait', status: 'active', dailyBudget: 0, totalSpend: 43109, results: 4, revenue: 0, messages: 4, costPerMessage: 10777, comments: 1, cpc: 0, cpm: 60970, ctr: 0, cpa: 10777, roas: 0, frequency: 0, aiRecommendation: 'optimize', startDate: '2026-03-13', currency: 'VND' },
  { id: 9, name: 'KUWAIT/N.THE/chuốt mi/996586026863068/Su', shopId: 'kuwait', status: 'active', dailyBudget: 0, totalSpend: 75264, results: 6, revenue: 0, messages: 6, costPerMessage: 12544, comments: 0, cpc: 0, cpm: 62350, ctr: 0, cpa: 12544, roas: 0, frequency: 0, aiRecommendation: 'optimize', startDate: '2026-01-18', currency: 'VND' },
  { id: 10, name: 'SAUDI/N.THE/trị thâm nách/103206809544651/Test', shopId: 'saudi', status: 'active', dailyBudget: 0, totalSpend: 48201, results: 11, revenue: 0, messages: 11, costPerMessage: 4382, comments: 1, cpc: 0, cpm: 33992, ctr: 0, cpa: 4382, roas: 0, frequency: 0, aiRecommendation: 'scale', startDate: '2026-03-16', currency: 'VND' },
  { id: 11, name: 'UAE/N.THE/chuốt mi/Sun/17-1', shopId: 'uae', status: 'active', dailyBudget: 0, totalSpend: 12910, results: 2, revenue: 0, messages: 2, costPerMessage: 6455, comments: 0, cpc: 0, cpm: 90915, ctr: 0, cpa: 6455, roas: 0, frequency: 0, aiRecommendation: 'optimize', startDate: '2026-01-17', currency: 'VND' },
];

export const spiedAds = [
  // ── Cosmetics (Philippines) ──
  { id: 1, pageName: 'BeautyIstanbul', libraryId: '1376024204316959', category: 'Cosmetics', status: 'winning', adFormat: 'image', adCopy: 'Register Online for free to visit the BEAUTYISTANBUL Exhibition and meet 1,400 exhibitors in 65 countries...', daysRunning: 98, likes: 18200, comments: 1240, shares: 3100, country: 'Philippines', platforms: ['fb', 'ig'], startDate: '2025-12-19', isActive: true, versions: true, notes: 'Exhibition B2B – chạy lâu, target nhà phân phối', thumbnail: '🏢' },
  { id: 2, pageName: 'Flower Knows Cosmetics', libraryId: '3674832202813901', category: 'Cosmetics', status: 'winning', adFormat: 'carousel', adCopy: "Shell's Jewel Collection – Where the Ocean's Magic Meets Your Beauty Ritual 🌊", daysRunning: 258, likes: 34500, comments: 2800, shares: 7200, country: 'Philippines', platforms: ['fb', 'ig', 'messenger', 'an'], startDate: '2025-07-12', isActive: true, versions: true, notes: 'Winning creative – carousel đẹp, brand Trung Quốc', thumbnail: '🌊' },
  { id: 3, pageName: 'Shine Bright Cosmetics', libraryId: '1565153671512547', category: 'Cosmetics', status: 'researching', adFormat: 'image', adCopy: 'أنت مش مجرد زبون...إنت فرد من عائلة "شاين برايت"! من قلب دبي، بنوصلك أجمل منتجات التجميل والعناية من كوريا وأوروبا 100% أصلية. كلّنا على واتساب: 00971158598268', daysRunning: 173, likes: 8700, comments: 620, shares: 1500, country: 'Philippines', platforms: ['ig'], startDate: '2025-10-06', isActive: true, versions: false, notes: 'Target Arab expats ở Philippines, WhatsApp funnel', thumbnail: '✨' },
  { id: 4, pageName: 'Success Path Jobs', libraryId: '1391556918573964', category: 'Cosmetics', status: 'new', adFormat: 'image', adCopy: 'Curious about entry-level positions in online advertising? This article shares various career options that require no prior experience.', daysRunning: 242, likes: 5600, comments: 380, shares: 890, country: 'Philippines', platforms: ['fb', 'ig'], startDate: '2025-07-28', isActive: true, versions: false, notes: 'Recruitment ad, liên quan cosmetics industry', thumbnail: '💼' },
  { id: 5, pageName: 'Gluta Lipo Caps', libraryId: '9048271653901547', category: 'Cosmetics', status: 'winning', adFormat: 'video', adCopy: '✨ GLUTA LIPO 13 in 1 ✨ Whitening + slimming capsule! #1 Best Seller sa Philippines. Order now – COD available!', daysRunning: 120, likes: 42000, comments: 5600, shares: 12400, country: 'Philippines', platforms: ['fb', 'ig', 'messenger'], startDate: '2025-11-27', isActive: true, versions: true, notes: '🏆 Top engagement – video UGC, COD model', thumbnail: '💊' },
  { id: 6, pageName: 'K-Beauty Manila', libraryId: '2847193650182734', category: 'Cosmetics', status: 'researching', adFormat: 'carousel', adCopy: '🇰🇷 Authentic Korean Skincare – COSRX, Some By Mi, Beauty of Joseon. Shop now with FREE shipping Metro Manila!', daysRunning: 45, likes: 9800, comments: 720, shares: 1800, country: 'Philippines', platforms: ['fb', 'ig'], startDate: '2026-02-10', isActive: true, versions: true, notes: 'Korean brands reseller, carousel creative tốt', thumbnail: '🇰🇷' },
  // ── Jewelry (Philippines) ──
  { id: 7, pageName: 'Greis Jewelers', libraryId: '1025302479365246', category: 'Jewelry', status: 'winning', adFormat: 'image', adCopy: 'Get updates on current jewelry trends to make smart investment choices. Gold & Diamond collections available.', daysRunning: 492, likes: 28000, comments: 1900, shares: 4600, country: 'Philippines', platforms: ['fb', 'ig'], startDate: '2024-11-20', isActive: true, versions: false, notes: '🏆 Chạy >1 năm – chắc chắn winning, investment angle', thumbnail: '💎' },
  { id: 8, pageName: 'Cor Bloom Jewelry', libraryId: '553661864302363', category: 'Jewelry', status: 'researching', adFormat: 'carousel', adCopy: 'Lovely Holidays! ✨ Dainty and dangling earrings, rings, necklaces. 3 ads using this content.', daysRunning: 470, likes: 15200, comments: 1100, shares: 2800, country: 'Philippines', platforms: ['fb', 'ig', 'an'], startDate: '2024-12-12', isActive: true, versions: true, notes: 'Multi-version A/B test, dainty jewelry niche', thumbnail: '✨' },
  { id: 9, pageName: 'Cor Bloom Jewelry', libraryId: '1086642549312797', category: 'Jewelry', status: 'tested', adFormat: 'image', adCopy: 'Dainty and dangling, is it the ear stack that you are looking for? 😍👂✨ #earstack #earparty #earcandy', daysRunning: 778, likes: 19800, comments: 1350, shares: 3400, country: 'Philippines', platforms: ['fb', 'ig', 'an'], startDate: '2024-02-08', isActive: true, versions: false, notes: 'Chạy >2 năm – super winning creative', thumbnail: '👂' },
  { id: 10, pageName: 'DIY Manila', libraryId: '819192209019978', category: 'Jewelry', status: 'winning', adFormat: 'image', adCopy: 'Your one stop shop 🛍 ✔️Paper Boxes ✔️Jewelry boxes ✔️Ribbons ✔️Shredded papers ✔️Alcohol holders...', daysRunning: 1760, likes: 56000, comments: 4200, shares: 11800, country: 'Philippines', platforms: ['fb', 'ig', 'messenger'], startDate: '2021-06-01', isActive: true, versions: false, notes: '🏆 5 năm – packaging supplier cho jewelry business', thumbnail: '📦' },
  { id: 11, pageName: 'Quill & Co. PH', libraryId: '7721934018234591', category: 'Jewelry', status: 'new', adFormat: 'video', adCopy: 'Handcrafted sterling silver jewelry 💍 Every piece tells a story. Made in Cebu, shipped worldwide 🌏', daysRunning: 14, likes: 2400, comments: 180, shares: 420, country: 'Philippines', platforms: ['fb', 'ig'], startDate: '2026-03-13', isActive: true, versions: false, notes: 'Brand mới, handcrafted angle, video UGC', thumbnail: '💍' },
  { id: 12, pageName: 'Quench PH Beauty', libraryId: '4829173650284712', category: 'Cosmetics', status: 'tested', adFormat: 'video', adCopy: '💧 SNAIL MUCIN ESSENCE 💧 97% Snail Extract – Glass skin in 7 days! 🐌✨ Shopee Mall Official. COD available!', daysRunning: 65, likes: 21000, comments: 2900, shares: 5800, country: 'Philippines', platforms: ['fb', 'ig', 'messenger'], startDate: '2026-01-21', isActive: true, versions: true, notes: 'Snail mucin trend – Shopee funnel, video review', thumbnail: '🐌' },
  // ── Cosmetics (Middle East) ──
  { id: 13, pageName: 'Nora Beauty SA', libraryId: '5839274018293741', category: 'Cosmetics', status: 'winning', adFormat: 'video', adCopy: 'كريم الكولاجين الذهبي ✨ تجديد البشرة في 14 يوم. اطلبي الآن واحصلي على خصم 40%! توصيل سريع لجميع مناطق المملكة 🇸🇦', daysRunning: 185, likes: 31200, comments: 4100, shares: 8900, country: 'Saudi Arabia', platforms: ['fb', 'ig', 'messenger'], startDate: '2025-09-24', isActive: true, versions: true, notes: '🏆 Top Saudi – Golden collagen, Arabic copy, UGC video', thumbnail: '🌟' },
  { id: 14, pageName: 'Dubai Glow Shop', libraryId: '7482910384721039', category: 'Cosmetics', status: 'researching', adFormat: 'carousel', adCopy: 'Korean Skincare 🇰🇷 Original products from Seoul. COSRX • Innisfree • Laneige. Free delivery UAE 🇦🇪 WhatsApp: +971501234567', daysRunning: 52, likes: 14300, comments: 890, shares: 2100, country: 'UAE', platforms: ['fb', 'ig'], startDate: '2026-02-03', isActive: true, versions: true, notes: 'K-beauty UAE market, WhatsApp order funnel', thumbnail: '🇦🇪' },
  { id: 15, pageName: 'Oman Beauty Hub', libraryId: '3948271650382947', category: 'Cosmetics', status: 'winning', adFormat: 'image', adCopy: 'سيروم فيتامين سي المركز 💛 بشرة مشرقة خلال أسبوع واحد. منتجات كورية أصلية. الشحن مجاني لجميع ولايات عمان 🇴🇲', daysRunning: 124, likes: 9800, comments: 1650, shares: 3200, country: 'Oman', platforms: ['fb', 'ig'], startDate: '2025-11-23', isActive: true, versions: false, notes: 'Vitamin C serum Oman – strong Arabic copy', thumbnail: '💛' },
  // ── Jewelry (Middle East) ──
  { id: 16, pageName: 'Zahara Gold KW', libraryId: '6291038472910384', category: 'Jewelry', status: 'winning', adFormat: 'video', adCopy: 'مجوهرات ذهبية عيار 21 ✨ تصاميم حصرية مستوحاة من التراث الخليجي. اطلبي الآن مع ضمان الجودة 💍', daysRunning: 340, likes: 22500, comments: 3200, shares: 5400, country: 'Kuwait', platforms: ['fb', 'ig', 'messenger'], startDate: '2025-04-21', isActive: true, versions: true, notes: '🏆 Gulf heritage inspired gold, strong engagement', thumbnail: '👑' },
  { id: 17, pageName: 'Al Majid Jewellery', libraryId: '8372910384729103', category: 'Jewelry', status: 'tested', adFormat: 'carousel', adCopy: 'Diamond Collection 2026 💎 Certified GIA diamonds. 0% installment payment available. Visit our showroom in Riyadh, Jeddah, Dammam.', daysRunning: 89, likes: 16700, comments: 2100, shares: 3800, country: 'Saudi Arabia', platforms: ['fb', 'ig', 'an'], startDate: '2025-12-28', isActive: true, versions: true, notes: 'Premium diamond brand, B2C showroom funnel', thumbnail: '💎' },
  { id: 18, pageName: 'Layali Silver OM', libraryId: '4829103847291038', category: 'Jewelry', status: 'researching', adFormat: 'image', adCopy: 'فضة 925 مطلية بالذهب 🌙 أناقة لا تقاوم بأسعار مناسبة. مجموعة ليالي الجديدة. توصيل لجميع دول الخليج', daysRunning: 67, likes: 7200, comments: 580, shares: 1400, country: 'Oman', platforms: ['ig'], startDate: '2026-01-19', isActive: true, versions: false, notes: 'Gold-plated silver, affordable luxury angle', thumbnail: '🌙' },
];

// ── Multi-Language Keyword Dictionary ──
export const spyKeywords = [
  { vi: 'Mỹ phẩm', en: 'Cosmetics', ph: 'Mga kosmetiko', fr: 'Produits de beauté', ar: 'مستحضرات تجميل', th: 'เครื่องสำอาง' },
  { vi: 'Skincare hot', en: 'Hot Skincare', ph: 'Mainit ang skincare', fr: 'Soins de la peau à la mode', ar: 'عناية بالبشرة', th: 'สกินแคร์ยอดนิยม' },
  { vi: 'Serum dưỡng', en: 'Nourishing Serum', ph: 'Serum', fr: 'Sérum', ar: 'سيروم مغذي', th: 'เซรั่มบำรุง' },
  { vi: 'Kem trắng', en: 'Whitening Cream', ph: 'Puting cream', fr: 'Crème blanche', ar: 'كريم تبييض', th: 'ครีมผิวขาว' },
  { vi: 'Mặt nạ', en: 'Mask', ph: 'maskara', fr: 'Masque', ar: 'قناع الوجه', th: 'มาสก์หน้า' },
  { vi: 'Son môi', en: 'Lipstick', ph: 'Lipstick', fr: 'Rouge à lèvres', ar: 'أحمر شفاه', th: 'ลิปสติก' },
  { vi: 'Kem chống nắng', en: 'Sunscreen', ph: 'Sunscreen', fr: 'Crème solaire', ar: 'واقي شمس', th: 'ครีมกันแดด' },
  { vi: 'Xịt khoáng', en: 'Mineral Spray', ph: 'Pag-spray ng mineral', fr: 'Spray minéral', ar: 'بخاخ معدني', th: 'สเปรย์น้ำแร่' },
  { vi: 'Collagen uống', en: 'Drinkable Collagen', ph: 'Collagen drink', fr: 'Boisson au collagène', ar: 'كولاجين شرب', th: 'คอลลาเจนชงดื่ม' },
  { vi: 'Phấn nước', en: 'Cushion Foundation', ph: 'Cushion', fr: 'Coussin', ar: 'كوشن فاونديشن', th: 'คุชชั่น' },
  { vi: 'Mascara dài', en: 'Long-lasting Mascara', ph: 'Pangmatagalang mascara', fr: 'Mascara longue tenue', ar: 'ماسكارا طويلة الأمد', th: 'มาสคาร่า' },
  { vi: 'Tẩy tế bào chết', en: 'Exfoliator', ph: 'Exfoliate', fr: 'Exfolier', ar: 'مقشر', th: 'สครับผิว' },
  { vi: 'Dưỡng da', en: 'Skin Care', ph: 'Pangangalaga sa balat', fr: 'Soins de la peau', ar: 'العناية بالبشرة', th: 'ดูแลผิว' },
  { vi: 'Trang điểm', en: 'Makeup', ph: 'make up', fr: 'Se maquiller', ar: 'مكياج', th: 'แต่งหน้า' },
  { vi: 'Mỹ phẩm Nhật', en: 'Japanese Cosmetics', ph: 'Mga pampaganda ng Hapon', fr: 'Cosmétiques japonais', ar: 'مستحضرات يابانية', th: 'เครื่องสำอางญี่ปุ่น' },
  { vi: 'Mỹ phẩm Hàn', en: 'Korean Cosmetics', ph: 'Mga kosmetikong Koreano', fr: 'Cosmétiques coréens', ar: 'مستحضرات كورية', th: 'เครื่องสำอางเกาหลี' },
  { vi: 'Mỹ phẩm Pháp', en: 'French Cosmetics', ph: 'Mga kosmetikong Pranses', fr: 'Cosmétiques français', ar: 'مستحضرات فرنسية', th: 'เครื่องสำอางฝรั่งเศส' },
  { vi: 'Kem body', en: 'Body Cream', ph: 'Cream sa katawan', fr: 'Crème pour le corps', ar: 'كريم الجسم', th: 'ครีมบำรุงผิวกาย' },
  { vi: 'Mặt nạ ngủ', en: 'Sleeping Mask', ph: 'Maskara sa pagtulog', fr: 'Masque de sommeil', ar: 'قناع النوم', th: 'สลีปปิ้งมาสก์' },
  { vi: 'Tẩy trang', en: 'Makeup Remover', ph: 'Pantanggal ng pampaganda', fr: 'Démaquillant', ar: 'مزيل مكياج', th: 'เช็ดเครื่องสำอาง' },
  { vi: 'Trang sức', en: 'Jewelry', ph: 'Alahas', fr: 'Bijoux', ar: 'مجوهرات', th: 'เครื่องประดับ' },
  { vi: 'Nhẫn', en: 'Ring', ph: 'Singsing', fr: 'Bague', ar: 'خاتم', th: 'แหวน' },
  { vi: 'Vòng cổ', en: 'Necklace', ph: 'Kuwintas', fr: 'Collier', ar: 'قلادة', th: 'สร้อยคอ' },
  { vi: 'Bông tai', en: 'Earrings', ph: 'Hikaw', fr: "Boucles d'oreilles", ar: 'أقراط', th: 'ต่างหู' },
  { vi: 'Lắc tay', en: 'Bracelet', ph: 'Pulseras', fr: 'Bracelet', ar: 'سوار', th: 'กำไลข้อมือ' },
];

// ── Product Scoring Criteria ──
export const scoringCriteria = [
  { id: 'weight', label: 'SP <250g', icon: '⚖️', desc: 'Phù hợp vận chuyển quốc tế' },
  { id: 'cost', label: 'Cost <15%', icon: '💰', desc: 'Biên lợi nhuận cao' },
  { id: 'trend', label: 'SP đang trend', icon: '📈', desc: 'Sản phẩm trending hiện tại' },
  { id: 'fewSKU', label: 'Ít size/mã', icon: '📦', desc: '1 size, 1 mã duy nhất – dễ quản kho' },
  { id: 'notFragile', label: 'Không dễ vỡ', icon: '🛡️', desc: 'Không cần lắp đặt, tư vấn nhiều' },
  { id: 'notTech', label: 'Không phải công nghệ', icon: '🚫', desc: 'Không phụ kiện điện thoại, giải trí' },
  { id: 'recurring', label: 'Tính quay vòng', icon: '🔄', desc: 'Hao mòn, hết hạn, cần thay thế' },
  { id: 'painPoint', label: 'Giải quyết nỗi đau', icon: '🎯', desc: 'SP có tính năng đặc biệt, giải quyết 1 vấn đề' },
  { id: 'multiUse', label: 'Đa dụng (2in1+)', icon: '🧩', desc: 'Giải quyết nhiều vấn đề cùng lúc' },
  { id: 'unique', label: 'Đẹp, độc, lạ', icon: '✨', desc: 'Khác biệt so với sản phẩm đại trà' },
];

// ── Product Matrix Quadrants ──
export const productMatrix = [
  { id: 'AB', feature: 'Mới', demand: 'Mới', score: 5, color: '#22c55e', label: 'Best Win', desc: 'SP hiếm, win rate cao. Tập trung vào lợi ích, giải quyết vấn đề mới.' },
  { id: 'CB', feature: 'Cũ', demand: 'Mới', score: 4, color: '#eab308', label: 'Khó tìm', desc: 'Tính năng cũ giải quyết nhu cầu mới. Khó tìm tài nguyên.' },
  { id: 'AC', feature: 'Mới', demand: 'Cũ', score: 3, color: '#f59e0b', label: 'Dễ Win', desc: 'Số lượng nhiều, dễ win. Tập trung vào tính năng mới.' },
  { id: 'DD', feature: 'Cũ', demand: 'Cũ', score: 2, color: '#ef4444', label: 'Khó Làm', desc: 'Cần USP mạnh, tính năng phụ, hình thức mẫu mã mới.' },
];

export const orders = [
  { id: 'POS-001', productName: 'Kem dưỡng da Vitamin C', shopId: 'saudi', quantity: 3, revenue: 141.75, campaignId: 1, source: 'Facebook Ads', date: '2026-03-22', customer: 'Ahmed Al-Rashid' },
  { id: 'POS-002', productName: 'Serum HA', shopId: 'uae', quantity: 2, revenue: 109.90, campaignId: 2, source: 'Facebook Ads', date: '2026-03-22', customer: 'Fatima Hassan' },
  { id: 'POS-003', productName: 'Son môi lì', shopId: 'qatar', quantity: 5, revenue: 249.75, campaignId: 5, source: 'Facebook Ads', date: '2026-03-22', customer: 'Noura Al-Thani' },
  { id: 'POS-004', productName: 'Tẩy trang micellar', shopId: 'saudi', quantity: 1, revenue: 50.00, campaignId: 7, source: 'Facebook Ads', date: '2026-03-21', customer: 'Layla Mohammed' },
  { id: 'POS-005', productName: 'Kem body lotion', shopId: 'kuwait', quantity: 4, revenue: 160.00, campaignId: 9, source: 'Organic', date: '2026-03-21', customer: 'Sara Al-Sabah' },
  { id: 'POS-006', productName: 'Serum HA', shopId: 'uae', quantity: 1, revenue: 54.95, campaignId: 2, source: 'Facebook Ads', date: '2026-03-21', customer: 'Mariam Khalil' },
  { id: 'POS-007', productName: 'Kem dưỡng da Vitamin C', shopId: 'saudi', quantity: 2, revenue: 94.50, campaignId: 1, source: 'Facebook Ads', date: '2026-03-20', customer: 'Rania Al-Saud' },
  { id: 'POS-008', productName: 'Son môi lì', shopId: 'qatar', quantity: 3, revenue: 149.85, campaignId: 5, source: 'Facebook Ads', date: '2026-03-20', customer: 'Aisha Bin Ali' },
];

export const chatbotScripts = [
  { id: 1, name: 'Chào hàng Skincare - Saudi', platform: 'pancake', status: 'active', flowNodes: ['Welcome', 'Hỏi nhu cầu da', 'Giới thiệu SP', 'Giá & Ưu đãi', 'Chốt đơn', 'Upsell'], lastUpdated: '2026-03-20' },
  { id: 2, name: 'CSKH sau mua - UAE', platform: 'botcake', status: 'active', flowNodes: ['Xác nhận đơn', 'HDSD sản phẩm', 'Hỏi feedback', 'Remarketing'], lastUpdated: '2026-03-18' },
  { id: 3, name: 'Chào hàng Makeup - Kuwait', platform: 'pancake', status: 'draft', flowNodes: ['Welcome', 'Xem catalog', 'Tư vấn màu', 'Giá', 'Order'], lastUpdated: '2026-03-22' },
  { id: 4, name: 'FAQ Bot - All shops', platform: 'botcake', status: 'active', flowNodes: ['Welcome', 'Shipping info', 'Return policy', 'Contact support'], lastUpdated: '2026-03-15' },
  { id: 5, name: 'Flash Sale - Qatar', platform: 'pancake', status: 'paused', flowNodes: ['Announce sale', 'Show products', 'Countdown', 'Quick order'], lastUpdated: '2026-03-10' },
];

export const contentItems = [
  { id: 1, title: 'Vitamin C Serum - Ad Copy AIDA', type: 'ad_copy', template: 'AIDA', status: 'published', productName: 'Vitamin C Serum', body: 'Attention: Làn da rạng rỡ chỉ sau 7 ngày!\nInterest: Serum Vitamin C 20% giúp làm sáng, mờ thâm, chống oxy hóa\nDesire: Hơn 10.000 khách hàng tại Saudi đã tin dùng\nAction: Inbox ngay để nhận ưu đãi 30% - Chỉ hôm nay!' },
  { id: 2, title: 'Son Lì - Hook Story Offer', type: 'ad_copy', template: 'HSO', status: 'published', productName: 'Son môi lì', body: 'Hook: Một thỏi son đi cả ngày không cần touch up?\nStory: Mình đã thử 20+ thỏi son mà chưa thỏi nào giữ màu được quá 4 tiếng...\nOffer: Inbox "SON" để nhận giá sốc + Free ship!' },
  { id: 3, title: 'HA Serum - PAS Format', type: 'ad_copy', template: 'PAS', status: 'draft', productName: 'Serum HA', body: 'Problem: Da khô, bong tróc vì thời tiết sa mạc?\nAgitate: Bạn đã thử nhiều cách mà da vẫn không cải thiện...\nSolution: Serum HA cấp ẩm sâu 72h - Giải pháp cho vùng Trung Đông!' },
];

export function getDashboardStats(shopId = 'all') {
  const filtered = shopId === 'all' ? campaigns : campaigns.filter(c => c.shopId === shopId);
  const activeFiltered = filtered.filter(c => c.status === 'active');
  
  const totalCampaigns = filtered.length;
  const activeCampaigns = activeFiltered.length;
  const totalSpend = filtered.reduce((sum, c) => sum + c.totalSpend, 0);
  const totalRevenue = filtered.reduce((sum, c) => sum + c.revenue, 0);
  const totalMessages = filtered.reduce((sum, c) => sum + (c.messages || 0), 0);
  const avgRoas = totalSpend > 0 ? totalRevenue / totalSpend : 0;
  
  return { totalCampaigns, activeCampaigns, totalSpend, totalRevenue, totalMessages, avgRoas };
}

export function getROASTrend() {
  return [
    { day: '17/03', roas: 2.8 },
    { day: '18/03', roas: 3.1 },
    { day: '19/03', roas: 2.9 },
    { day: '20/03', roas: 3.4 },
    { day: '21/03', roas: 3.2 },
    { day: '22/03', roas: 3.6 },
    { day: '23/03', roas: 3.3 },
  ];
}

export function getCPCByShop() {
  return shops.filter(s => s.id !== 'all').map(shop => {
    const shopCampaigns = campaigns.filter(c => c.shopId === shop.id && c.status === 'active');
    const avgCPC = shopCampaigns.length > 0
      ? shopCampaigns.reduce((sum, c) => sum + c.cpc, 0) / shopCampaigns.length
      : 0;
    return { shop: shop.flag + ' ' + shop.country, cpc: Math.round(avgCPC * 100) / 100 };
  });
}
