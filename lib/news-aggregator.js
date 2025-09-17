// 7/24 Otomatik Haber Çekme Sistemi - Demo Mode
// Gerçek News API'ye geçiş için hazır yapı

export const NEWS_CATEGORIES = {
  DUNYA: 'dunya',
  EKONOMI: 'ekonomi', 
  POLITIKA: 'politika',
  SAGLIK: 'saglik',
  SPOR: 'spor',
  TEKNOLOJI: 'teknoloji'
};

export const CATEGORY_CONFIG = {
  [NEWS_CATEGORIES.DUNYA]: {
    name: 'Dünya',
    color: '#DC2626',
    icon: '🌍',
    keywords: ['dünya', 'uluslararası', 'ülke', 'dış', 'global', 'kıta'],
    sources: ['BBC Türkçe', 'CNN Türk', 'Anadolu Ajansı', 'Reuters', 'Associated Press']
  },
  [NEWS_CATEGORIES.EKONOMI]: {
    name: 'Ekonomi', 
    color: '#059669',
    icon: '💰',
    keywords: ['ekonomi', 'piyasa', 'dolar', 'euro', 'borsa', 'finans', 'ticaret', 'yatırım'],
    sources: ['Bloomberg HT', 'Ekonomist', 'Dünya Gazetesi', 'Hürriyet Ekonomi', 'Milliyet Ekonomi']
  },
  [NEWS_CATEGORIES.POLITIKA]: {
    name: 'Politika',
    color: '#7C3AED', 
    icon: '🏛️',
    keywords: ['siyaset', 'hükümet', 'parti', 'milletvekili', 'meclis', 'seçim', 'başkan'],
    sources: ['T24', 'Sözcü', 'Cumhuriyet', 'Yeni Şafak', 'Akşam']
  },
  [NEWS_CATEGORIES.SAGLIK]: {
    name: 'Sağlık',
    color: '#DC2626',
    icon: '🏥', 
    keywords: ['sağlık', 'hastane', 'doktor', 'ilaç', 'tedavi', 'hastalık', 'tıp'],
    sources: ['Sağlık Bakanlığı', 'Medimagazin', 'Medical Park', 'Doktorlar.org', 'Sağlık Haberleri']
  },
  [NEWS_CATEGORIES.SPOR]: {
    name: 'Spor',
    color: '#EA580C',
    icon: '⚽',
    keywords: ['futbol', 'basketbol', 'voleybol', 'takım', 'maç', 'lig', 'şampiyon'],
    sources: ['Fanatik', 'Fotomaç', 'Spor Toto', 'A Spor', 'Aspor']
  },
  [NEWS_CATEGORIES.TEKNOLOJI]: {
    name: 'Teknoloji',
    color: '#2563EB',
    icon: '💻',
    keywords: ['teknoloji', 'bilişim', 'yapay zeka', 'mobil', 'internet', 'dijital', 'yazılım'],
    sources: ['Webrazzi', 'ShiftDelete.Net', 'Tamindir', 'Chip Online', 'DonanımHaber']
  }
};

// Demo haber şablonları - gerçekçi başlıklar
const NEWS_TEMPLATES = {
  [NEWS_CATEGORIES.DUNYA]: [
    "{{country}} ile {{country2}} arasında önemli diplomatik görüşme",
    "{{organization}} yeni kararlar açıkladı",
    "{{country}}'da yaşanan gelişmeler dikkat çekiyor", 
    "Uluslararası toplumdan {{topic}} konusunda önemli adım",
    "{{country}} ekonomisinde yeni dönem başlıyor",
    "{{region}} bölgesinde önemli gelişmeler yaşanıyor"
  ],
  [NEWS_CATEGORIES.EKONOMI]: [
    "Dolar/TL kuru {{direction}} yönlü hareket etti",
    "Borsa İstanbul'da {{sector}} sektörü öne çıktı",
    "Merkez Bankası'ndan önemli {{topic}} açıklaması",
    "{{company}} şirketinin büyük yatırım planı",
    "İhracat rakamlarında {{period}} rekoru",
    "{{sector}} sektöründe yeni gelişmeler"
  ],
  [NEWS_CATEGORIES.POLITIKA]: [
    "{{party}} partisinden önemli {{topic}} açıklaması",
    "Meclis'te {{bill}} yasası görüşülecek",
    "{{ministry}} Bakanlığı'ndan yeni düzenleme",
    "{{topic}} konusunda partiler arası görüş ayrılığı",
    "Yerel yönetimlerde {{topic}} projesi başlatıldı",
    "{{city}} Büyükşehir Belediyesi'nden önemli proje"
  ],
  [NEWS_CATEGORIES.SAGLIK]: [
    "Sağlık Bakanlığı'ndan {{disease}} için yeni önlem",
    "{{hospital}} hastanesinde ilk kez {{treatment}} uygulandı",
    "{{medicine}} ilacı için önemli gelişme",
    "Doktorlardan {{season}} mevsimi için uyarı",
    "{{city}}'de yeni sağlık tesisi açıldı",
    "{{topic}} konusunda uzmanlardan önemli açıklama"
  ],
  [NEWS_CATEGORIES.SPOR]: [
    "{{team}} {{team2}}'yi {{score}} mağlup etti",
    "{{league}} liginde {{week}}. hafta sonuçları",
    "{{player}} {{team}}'a transfer oldu",
    "Türk sporunda {{achievement}} başarısı",
    "{{sport}} dalında önemli müsabaka yaklaşıyor",
    "{{team}} teknik direktörü {{coach}} ile anlaştı"
  ],
  [NEWS_CATEGORIES.TEKNOLOJI]: [
    "{{company}}'den yeni {{product}} duyurusu",
    "Yapay zeka alanında {{innovation}} gelişmesi",
    "{{platform}} platformunda yeni {{feature}} özelliği",
    "Türkiye'de {{technology}} teknolojisi yaygınlaşıyor",
    "{{sector}} sektoründe dijital dönüşüm hızlanıyor",
    "{{startup}} girişimi {{investment}} yatırım aldı"
  ]
};

// Değişken havuzları
const VARIABLES = {
  country: ['ABD', 'Almanya', 'Fransa', 'İngiltere', 'Japonya', 'Çin', 'Rusya', 'İtalya', 'Kanada', 'Avustralya'],
  country2: ['Türkiye', 'İspanya', 'Hollanda', 'Belçika', 'Avusturya', 'İsveç', 'Norveç', 'Danimarka'],
  organization: ['NATO', 'AB', 'BM', 'G20', 'OECD', 'IMF', 'Dünya Bankası'],
  topic: ['iklim değişikliği', 'enerji krizi', 'göç sorunu', 'ticaret anlaşması', 'güvenlik'],
  region: ['Ortadoğu', 'Balkanlar', 'Uzak Doğu', 'Latin Amerika', 'Afrika'],
  direction: ['yukarı', 'aşağı', 'yatay'],
  sector: ['teknoloji', 'turizm', 'enerji', 'bankacılık', 'otomotiv', 'tekstil'],
  company: ['Türk Telekom', 'Garanti BBVA', 'Arçelik', 'Tüpraş', 'Migros', 'BİM'],
  period: ['aylık', 'yıllık', 'dönemlik'],
  party: ['AK Parti', 'CHP', 'MHP', 'İYİ Parti'],
  bill: ['dijital', 'çevre', 'eğitim', 'sağlık', 'ulaştırma'],
  ministry: ['İçişleri', 'Dışişleri', 'Sağlık', 'Eğitim', 'Ulaştırma'],
  city: ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana'],
  disease: ['grip', 'Covid-19', 'kalp hastalığı', 'diyabet', 'kanser'],
  hospital: ['Acıbadem', 'Memorial', 'Medicana', 'Liv Hospital'],
  treatment: ['robotik cerrahi', 'gen terapisi', 'lazer tedavisi'],
  medicine: ['aşı', 'antibiyotik', 'vitamin'],
  season: ['kış', 'bahar', 'yaz', 'sonbahar'],
  team: ['Galatasaray', 'Fenerbahçe', 'Beşiktaş', 'Trabzonspor', 'Başakşehir'],
  team2: ['Real Madrid', 'Barcelona', 'Bayern Münih', 'Liverpool', 'PSG'],
  score: ['2-1', '3-0', '1-1', '2-2', '4-1'],
  league: ['Süper Lig', 'TFF 1. Lig', 'Basketbol Süper Ligi'],
  week: ['1', '2', '3', '4', '5', '6', '7', '8'],
  player: ['Mesut Özil', 'Burak Yılmaz', 'Hakan Çalhanoğlu', 'Cengiz Ünder'],
  achievement: ['olimpiyat', 'dünya şampiyonası', 'avrupa'],
  sport: ['atletizm', 'yüzme', 'güreş', 'halter'],
  coach: ['Fatih Terim', 'Abdullah Avcı', 'Ersun Yanal'],
  company: ['Apple', 'Google', 'Microsoft', 'Meta', 'Tesla', 'Amazon'],
  product: ['iPhone', 'Galaxy', 'MacBook', 'tablet', 'akıllı saat'],
  innovation: ['ChatGPT', 'otonom araç', 'drone', 'robot'],
  platform: ['Instagram', 'Twitter', 'LinkedIn', 'TikTok'],
  feature: ['mesajlaşma', 'canlı yayın', 'alışveriş', 'ödeme'],
  technology: ['5G', 'blockchain', 'IoT', 'AR/VR'],
  startup: ['Getir', 'Trendyol', 'Hepsiburada', 'BiTaksi'],
  investment: ['10 milyon dolar', '50 milyon dolar', '100 milyon dolar']
};

// Haber içeriği üretme fonksiyonu
export function generateNewsContent(category, title) {
  const templates = [
    `${title} konusunda yapılan açıklamalar büyük ilgi gördü. Uzmanlar, bu gelişmenin sektör üzerinde olumlu etkiler yaratacağını belirtiyor.`,
    
    `Son günlerde yaşanan ${title.toLowerCase()} gelişmeleri, kamuoyunda geniş yankı uyandırdı. Konuya ilişkin detaylar netleşmeye devam ediyor.`,
    
    `${title} başlığı altında gerçekleştirilen çalışmalar meyvelerini vermeye başladı. İlgili taraflar konuyla ilgili olumlu açıklamalar yapıyor.`,
    
    `Gündem olan ${title.toLowerCase()} konusunda yeni gelişmeler yaşanıyor. Uzmanlar durumu yakından takip ediyor ve değerlendirmelerini paylaşıyor.`,
    
    `${title} ile ilgili son dakika gelişmeleri dikkat çekiyor. Konu hakkında yapılan analizler, önemli sonuçlar ortaya koyuyor.`
  ];
  
  const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
  
  // Kategori spesifik ek bilgiler
  const categoryDetails = {
    [NEWS_CATEGORIES.DUNYA]: 'Uluslararası gözlemciler durumu yakından takip ediyor.',
    [NEWS_CATEGORIES.EKONOMI]: 'Piyasalarda bu gelişme olumlu karşılandı.',
    [NEWS_CATEGORIES.POLITIKA]: 'Muhalefet partileri konuya ilişkin açıklama yapacak.',
    [NEWS_CATEGORIES.SAGLIK]: 'Sağlık uzmanları vatandaşları bilgilendirdi.',
    [NEWS_CATEGORIES.SPOR]: 'Taraftar grupları gelişmeyi sevinçle karşıladı.',
    [NEWS_CATEGORIES.TEKNOLOJI]: 'Teknoloji sektöründe yenilik beklentileri artıyor.'
  };
  
  return `${randomTemplate}\n\n${categoryDetails[category] || ''}\n\nDetaylar gelişiyor...`;
}

// Başlık üretme fonksiyonu
export function generateNewsTitle(category) {
  const templates = NEWS_TEMPLATES[category] || NEWS_TEMPLATES[NEWS_CATEGORIES.DUNYA];
  const template = templates[Math.floor(Math.random() * templates.length)];
  
  // Template içindeki {{variable}} değerlerini değiştir
  let title = template;
  const matches = title.match(/{{(\w+)}}/g);
  
  if (matches) {
    matches.forEach(match => {
      const variable = match.replace(/[{}]/g, '');
      const values = VARIABLES[variable] || ['değer'];
      const randomValue = values[Math.floor(Math.random() * values.length)];
      title = title.replace(match, randomValue);
    });
  }
  
  return title;
}

// Özet üretme fonksiyonu
export function generateNewsSummary(title, category) {
  const summaryTemplates = [
    `${title} konusunda önemli gelişmeler yaşanıyor.`,
    `Son dakika: ${title} haberi gündemde.`,
    `${title} ile ilgili detaylar netleşiyor.`,
    `${title} konusunda uzmanlar açıklama yaptı.`,
    `${title} gelişmesi dikkat çekiyor.`
  ];
  
  return summaryTemplates[Math.floor(Math.random() * summaryTemplates.length)];
}

// Rastgele görsel URL üretme
export function generateNewsImage(category) {
  const imageCategories = {
    [NEWS_CATEGORIES.DUNYA]: [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1597149962419-0d900ac2e296?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1589519160732-57fc498494f8?w=800&h=400&fit=crop'
    ],
    [NEWS_CATEGORIES.EKONOMI]: [
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1634730430373-8c3f16ba5c3b?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=800&h=400&fit=crop'
    ],
    [NEWS_CATEGORIES.POLITIKA]: [
      'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1585841019774-0a4ba7d3bde5?w=800&h=400&fit=crop'
    ],
    [NEWS_CATEGORIES.SAGLIK]: [
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1584432810601-6c7f27d2362b?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=400&fit=crop'
    ],
    [NEWS_CATEGORIES.SPOR]: [
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&h=400&fit=crop'
    ],
    [NEWS_CATEGORIES.TEKNOLOJI]: [
      'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&h=400&fit=crop',
      'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop'
    ]
  };
  
  const images = imageCategories[category] || imageCategories[NEWS_CATEGORIES.DUNYA];
  return images[Math.floor(Math.random() * images.length)];
}

// Ana haber üretme fonksiyonu
export function generateDemoNews(category, count = 5) {
  const news = [];
  const config = CATEGORY_CONFIG[category];
  
  for (let i = 0; i < count; i++) {
    const title = generateNewsTitle(category);
    const summary = generateNewsSummary(title, category);
    const content = generateNewsContent(category, title);
    const image = generateNewsImage(category);
    const source = config.sources[Math.floor(Math.random() * config.sources.length)];
    
    // Gerçekçi tarih (son 24 saat içinde)
    const publishedAt = new Date();
    publishedAt.setHours(publishedAt.getHours() - Math.floor(Math.random() * 24));
    
    news.push({
      id: `demo-${category}-${Date.now()}-${i}`,
      title,
      summary,
      content,
      featuredImage: image,
      categoryId: category,
      category: config.name,
      authorId: 'ai-generator',
      author: 'Haber Editörü',
      source,
      status: 'published',
      isBreaking: Math.random() < 0.1, // 10% şansla son dakika
      isFeatured: Math.random() < 0.2, // 20% şansla öne çıkan
      viewCount: Math.floor(Math.random() * 1000) + 100,
      publishedAt: publishedAt.toISOString(),
      createdAt: publishedAt.toISOString(),
      updatedAt: publishedAt.toISOString(),
      metadata: {
        isDemo: true,
        category: category,
        generatedAt: new Date().toISOString(),
        keywords: config.keywords.slice(0, 3)
      }
    });
  }
  
  return news;
}

// Tüm kategoriler için haber üretme
export function generateAllCategoryNews(countPerCategory = 5) {
  const allNews = {};
  
  Object.values(NEWS_CATEGORIES).forEach(category => {
    allNews[category] = generateDemoNews(category, countPerCategory);
  });
  
  return allNews;
}

// API Client sınıfı
export class NewsAggregator {
  constructor(options = {}) {
    this.isDemo = options.demo || false;
    this.apiKey = options.apiKey || process.env.NEWS_API_KEY || null;
    this.updateInterval = options.updateInterval || 5 * 60 * 1000; // 5 dakika
    this.cache = new Map();
    this.lastUpdate = new Map();
    this.baseUrl = 'https://newsapi.org/v2';
  }
  
  // Kategori mapping (News API kategorileri)
  getCategoryMapping(category) {
    const mapping = {
      [NEWS_CATEGORIES.DUNYA]: 'general',
      [NEWS_CATEGORIES.EKONOMI]: 'business', 
      [NEWS_CATEGORIES.POLITIKA]: 'general',
      [NEWS_CATEGORIES.SAGLIK]: 'health',
      [NEWS_CATEGORIES.SPOR]: 'sports',
      [NEWS_CATEGORIES.TEKNOLOJI]: 'technology'
    };
    return mapping[category] || 'general';
  }

  // Ülke kodu mapping - Dünya hariç hepsi Türkiye
  getCountryCode(category) {
    return category === NEWS_CATEGORIES.DUNYA ? 'us' : 'tr';
  }

  // Türkçe arama keywords
  getSearchKeywords(category) {
    const keywords = {
      [NEWS_CATEGORIES.DUNYA]: 'international OR world OR global OR dünya OR uluslararası',
      [NEWS_CATEGORIES.EKONOMI]: 'türkiye ekonomi OR türk lirası OR borsa istanbul OR tcmb OR merkez bankası OR ekonomik',
      [NEWS_CATEGORIES.POLITIKA]: 'türkiye OR erdoğan OR ak parti OR chp OR mhp OR meclis OR hükümet OR cumhurbaşkanı',
      [NEWS_CATEGORIES.SAGLIK]: 'türkiye sağlık OR sağlık bakanlığı OR hastane OR doktor OR covid OR aşı',
      [NEWS_CATEGORIES.SPOR]: 'türkiye spor OR galatasaray OR fenerbahçe OR beşiktaş OR trabzonspor OR milli takım',
      [NEWS_CATEGORIES.TEKNOLOJI]: 'türkiye teknoloji OR türk teknoloji OR startup OR bilişim OR dijital türkiye'
    };
    return keywords[category] || 'türkiye';
  }
  
  // Kategoriye göre haber çekme
  async getNewsByCategory(category, options = {}) {
    const { 
      limit = 10, 
      page = 1, 
      language = 'en',
      forceRefresh = false 
    } = options;
    
    if (this.isDemo) {
      return this.getDemoNewsByCategory(category, { limit, page });
    }
    
    if (!this.apiKey) {
      console.warn('No News API key provided, falling back to demo mode');
      return this.getDemoNewsByCategory(category, { limit, page });
    }
    
    const cacheKey = `real-${category}-${limit}-${page}-${language}`;
    const now = Date.now();
    
    // Cache kontrolü
    if (!forceRefresh && 
        this.cache.has(cacheKey) && 
        this.lastUpdate.has(cacheKey) && 
        (now - this.lastUpdate.get(cacheKey)) < this.updateInterval) {
      return this.cache.get(cacheKey);
    }
    
    try {
      // News API'den haber çek
      const realNews = await this.fetchFromNewsAPI(category, { limit, page, language });
      
      // Cache'e kaydet
      this.cache.set(cacheKey, realNews);
      this.lastUpdate.set(cacheKey, now);
      
      return realNews;
      
    } catch (error) {
      console.error(`Error fetching real news for ${category}:`, error);
      
      // Hata durumunda demo veriye fallback
      console.log(`Falling back to demo data for ${category}`);
      return this.getDemoNewsByCategory(category, { limit, page });
    }
  }

  // News API'den veri çekme
  async fetchFromNewsAPI(category, options = {}) {
    const { limit = 10, page = 1, language = 'tr' } = options;
    
    const categoryMapping = this.getCategoryMapping(category);
    const countryCode = this.getCountryCode(category);
    const searchKeywords = this.getSearchKeywords(category);
    
    let url, params;
    
    try {
      if (category === NEWS_CATEGORIES.DUNYA) {
        // Dünya haberleri için everything endpoint (global)
        url = `${this.baseUrl}/everything`;
        params = new URLSearchParams({
          q: 'international OR world OR global',
          language: 'en',  // Global haberler için İngilizce
          sortBy: 'publishedAt',
          pageSize: Math.min(limit, 20),
          page: page,
          apiKey: this.apiKey,
          sources: 'bbc-news,cnn,reuters,al-jazeera-english,associated-press'
        });
      } else {
        // Türkiye odaklı haberler için everything endpoint
        url = `${this.baseUrl}/everything`;
        params = new URLSearchParams({
          q: searchKeywords,
          language: 'tr',  // Türkçe haberler
          sortBy: 'publishedAt',
          pageSize: Math.min(limit, 20),
          page: page,
          apiKey: this.apiKey,
          domains: 'hurriyet.com.tr,milliyet.com.tr,sabah.com.tr,sozcu.com.tr,cumhuriyet.com.tr,haberturk.com,ntv.com.tr,cnnturk.com,trt.net.tr'
        });
        
        // Eğer Türkçe kaynaklardan sonuç gelmezse, İngilizce Turkey araması yap
        if (!params.get('domains')) {
          params.set('q', `Turkey ${searchKeywords.replace(/türkiye|türk/gi, 'Turkey Turkish')}`);
          params.set('language', 'en');
          params.delete('domains');
        }
      }
      
      console.log(`Fetching Turkish news from News API: ${url}?${params.toString()}`);
      
      const response = await fetch(`${url}?${params.toString()}`, {
        timeout: 15000, // 15 saniye timeout
        headers: {
          'User-Agent': 'Degisim-News-Platform/1.0'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`News API HTTP Error ${response.status}:`, errorText);
        
        if (response.status === 429) {
          throw new Error('News API rate limit exceeded - using demo data');
        } else if (response.status === 401) {
          throw new Error('News API authentication failed - check API key');
        } else {
          throw new Error(`News API HTTP ${response.status}: ${errorText}`);
        }
      }
      
      const data = await response.json();
      
      if (data.status !== 'ok') {
        console.error('News API Status Error:', data);
        throw new Error(`News API Status Error: ${data.message || 'Unknown error'}`);
      }
      
      if (!data.articles || data.articles.length === 0) {
        console.warn(`No Turkish articles found for category ${category}, trying fallback...`);
        
        // Türkçe haber bulunamazsa, genel Turkey araması yap
        if (category !== NEWS_CATEGORIES.DUNYA) {
          return await this.fetchFallbackTurkishNews(category, options);
        }
        
        throw new Error('No articles found');
      }
      
      console.log(`✅ Fetched ${data.articles.length} Turkish articles for ${category}`);
      
      // Verileri transform et
      const transformedNews = data.articles
        .filter(article => article.title && article.title !== '[Removed]') // Kaldırılmış haberleri filtrele
        .map((article, index) => ({
          id: `newsapi-${category}-${Date.now()}-${index}`,
          title: article.title,
          summary: article.description || article.content?.substring(0, 200) + '...' || 'Detaylar haberde...',
          content: article.content || article.description || 'İçerik mevcut değil.',
          featuredImage: article.urlToImage || generateNewsImage(category),
          categoryId: category,
          category: CATEGORY_CONFIG[category]?.name || category,
          authorId: 'newsapi-source',
          author: article.author || article.source?.name || 'Haber Kaynağı',
          source: article.source?.name || 'Haber Kaynağı',
          url: article.url,
          status: 'published',
          isBreaking: Math.random() < 0.15, // 15% şansla son dakika
          isFeatured: index < 3, // İlk 3 haber öne çıkan
          viewCount: Math.floor(Math.random() * 5000) + 500,
          publishedAt: article.publishedAt || new Date().toISOString(),
          createdAt: article.publishedAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          metadata: {
            isRealNews: true,
            source: 'newsapi.org',
            category: category,
            originalUrl: article.url,
            fetchedAt: new Date().toISOString(),
            language: category === NEWS_CATEGORIES.DUNYA ? 'en' : 'tr'
          }
        }));
      
      return {
        news: transformedNews,
        pagination: {
          page,
          limit,
          total: data.totalResults || transformedNews.length,
          pages: Math.ceil((data.totalResults || transformedNews.length) / limit)
        },
        category: CATEGORY_CONFIG[category]?.name || category,
        lastUpdated: new Date().toISOString(),
        source: category === NEWS_CATEGORIES.DUNYA ? 'News API (Global)' : 'News API (Türkiye)',
        totalResults: data.totalResults,
        apiStatus: 'success'
      };
      
    } catch (error) {
      console.error(`News API Error for ${category}:`, error.message);
      
      // Hata durumunda demo veriye fallback
      console.log(`📰 Falling back to demo data for ${category}`);
      const demoResult = this.getDemoNewsByCategory(category, { limit, page });
      
      // Demo result'a API hata bilgisi ekle
      const result = await demoResult;
      result.source = 'Demo (API Error)';
      result.apiError = error.message;
      result.apiStatus = 'fallback';
      
      return result;
    }
  }

  // Türkçe haber bulunamazsa fallback
  async fetchFallbackTurkishNews(category, options = {}) {
    const { limit = 10, page = 1 } = options;
    
    try {
      console.log(`Trying fallback Turkish search for ${category}...`);
      
      // Genel Turkey + kategori araması
      const fallbackKeywords = {
        [NEWS_CATEGORIES.EKONOMI]: 'Turkey economy OR Turkish lira OR Istanbul borsa',
        [NEWS_CATEGORIES.POLITIKA]: 'Turkey politics OR Erdogan OR Turkish government',
        [NEWS_CATEGORIES.SAGLIK]: 'Turkey health OR Turkish healthcare',
        [NEWS_CATEGORIES.SPOR]: 'Turkey sports OR Turkish football OR Galatasaray OR Fenerbahce',
        [NEWS_CATEGORIES.TEKNOLOJI]: 'Turkey technology OR Turkish tech OR Istanbul startup'
      };
      
      const url = `${this.baseUrl}/everything`;
      const params = new URLSearchParams({
        q: fallbackKeywords[category] || 'Turkey',
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: Math.min(limit, 20),
        page: page,
        apiKey: this.apiKey
      });
      
      const response = await fetch(`${url}?${params.toString()}`);
      
      if (response.ok) {
        const data = await response.json();
        if (data.articles && data.articles.length > 0) {
          console.log(`✅ Found ${data.articles.length} fallback articles for ${category}`);
          
          // Transform and return
          const transformedNews = data.articles
            .filter(article => article.title && article.title !== '[Removed]')
            .map((article, index) => ({
              id: `newsapi-fallback-${category}-${Date.now()}-${index}`,
              title: article.title,
              summary: article.description || 'Türkiye ile ilgili önemli gelişme...',
              content: article.description || article.content || 'İçerik mevcut değil.',
              featuredImage: article.urlToImage || generateNewsImage(category),
              categoryId: category,
              category: CATEGORY_CONFIG[category]?.name || category,
              authorId: 'newsapi-source',
              author: article.source?.name || 'Uluslararası Kaynak',
              source: article.source?.name || 'International Source',
              url: article.url,
              status: 'published',
              isBreaking: Math.random() < 0.1,
              isFeatured: index < 2,
              viewCount: Math.floor(Math.random() * 2000) + 300,
              publishedAt: article.publishedAt || new Date().toISOString(),
              createdAt: article.publishedAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              metadata: {
                isRealNews: true,
                source: 'newsapi.org',
                category: category,
                originalUrl: article.url,
                fetchedAt: new Date().toISOString(),
                language: 'en',
                isFallback: true
              }
            }));
          
          return {
            news: transformedNews,
            pagination: {
              page,
              limit,
              total: data.totalResults || transformedNews.length,
              pages: Math.ceil((data.totalResults || transformedNews.length) / limit)
            },
            category: CATEGORY_CONFIG[category]?.name || category,
            lastUpdated: new Date().toISOString(),
            source: 'News API (Turkey Fallback)',
            totalResults: data.totalResults,
            apiStatus: 'fallback'
          };
        }
      }
      
      throw new Error('No fallback articles found');
      
    } catch (error) {
      console.error(`Fallback search failed for ${category}:`, error.message);
      throw error;
    }
  }
  
  // Demo haber çekme
  getDemoNewsByCategory(category, options = {}) {
    const { limit = 10, page = 1 } = options;
    const cacheKey = `${category}-${limit}-${page}`;
    const now = Date.now();
    
    // Cache kontrolü (5 dakika)
    if (this.cache.has(cacheKey) && 
        this.lastUpdate.has(cacheKey) && 
        (now - this.lastUpdate.get(cacheKey)) < this.updateInterval) {
      return Promise.resolve(this.cache.get(cacheKey));
    }
    
    // Yeni haber üret
    const totalNews = generateDemoNews(category, limit * 3); // Daha fazla haber üret
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedNews = totalNews.slice(startIndex, endIndex);
    
    const result = {
      news: paginatedNews,
      pagination: {
        page,
        limit,
        total: totalNews.length,
        pages: Math.ceil(totalNews.length / limit)
      },
      category: CATEGORY_CONFIG[category]?.name || category,
      lastUpdated: new Date().toISOString()
    };
    
    // Cache'e kaydet
    this.cache.set(cacheKey, result);
    this.lastUpdate.set(cacheKey, now);
    
    return Promise.resolve(result);
  }
  
  // Tüm kategorilerden haber al
  async getAllCategoryNews(options = {}) {
    const { limit = 5 } = options;
    const allNews = {};
    
    for (const category of Object.values(NEWS_CATEGORIES)) {
      try {
        const result = await this.getNewsByCategory(category, { limit });
        allNews[category] = result;
      } catch (error) {
        console.error(`Error fetching news for category ${category}:`, error);
        allNews[category] = { news: [], error: error.message };
      }
    }
    
    return allNews;
  }
  
  // Cache temizleme
  clearCache() {
    this.cache.clear();
    this.lastUpdate.clear();
  }
  
  // Demo modundan gerçek API'ye geçiş
  enableRealAPI(apiKey) {
    this.isDemo = false;
    this.apiKey = apiKey;
    this.clearCache();
  }
}

// Singleton instance - Gerçek API ile
export const newsAggregator = new NewsAggregator({ demo: false, apiKey: process.env.NEWS_API_KEY });

export default {
  NEWS_CATEGORIES,
  CATEGORY_CONFIG,
  generateDemoNews,
  generateAllCategoryNews,
  NewsAggregator,
  newsAggregator
};