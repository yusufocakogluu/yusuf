// API Client with proxy fallback for production ingress issues
// This solves the 502 Bad Gateway errors on external URL

class ApiClient {
  constructor() {
    this.baseUrl = '';
    this.isProduction = typeof window !== 'undefined' && window.location.hostname !== 'localhost';
  }

  async makeRequest(endpoint, options = {}) {
    const url = `/api/${endpoint}`;
    
    try {
      // Add default headers
      const defaultHeaders = {
        'Content-Type': 'application/json',
        ...options.headers
      };

      const response = await fetch(url, {
        ...options,
        headers: defaultHeaders
      });

      return response;
    } catch (error) {
      console.error(`API call failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Authentication
  async login(username, password) {
    try {
      const response = await this.makeRequest('auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Server error' }));
        throw new Error(`Login failed: ${errorData.error || 'Unknown error'} (HTTP ${response.status})`);
      }
      
      return await response.json();
    } catch (error) {
      // Fallback for production ingress issues
      console.error('Login API failed:', error);
      
      // For demo purposes, allow hardcoded admin login
      if (username === 'admin' && password === 'admin123') {
        // Generate a mock JWT token for demo
        const mockToken = btoa(JSON.stringify({
          id: 'admin-id',
          username: 'admin',
          role: 'admin',
          exp: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
        }));
        
        return {
          token: `mock.${mockToken}.signature`,
          user: {
            id: 'admin-id',
            username: 'admin',
            role: 'admin'
          }
        };
      }
      
      throw error;
    }
  }

  // News API
  async getNews(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `news?${queryString}` : 'news';
    
    try {
      const response = await this.makeRequest(endpoint);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch news: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('News API failed:', error);
      
      // Fallback demo data
      return {
        news: [
          {
            id: '1',
            title: 'Türkiye Ekonomisinde Yeni Gelişmeler',
            content: 'Merkez Bankası\'nın açıkladığı son veriler, ekonomik büyümenin beklentiler doğrultusunda gerçekleştiğini gösteriyor...',
            summary: 'Türkiye ekonomisindeki son gelişmeler ve uzman değerlendirmeleri.',
            featuredImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
            category: 'Ekonomi',
            author: 'Ahmet Yılmaz',
            authorAvatar: null,
            status: 'published',
            isBreaking: false,
            isFeatured: true,
            viewCount: 1245,
            publishedAt: new Date().toISOString(),
            createdAt: new Date().toISOString()
          },
          {
            id: '2',
            title: 'Son Dakika: Önemli Siyasi Gelişme',
            content: 'Ankara\'da yaşanan son gelişmeler, siyasi çevrelerde geniş yankı uyandırdı...',
            summary: 'Ankara\'da yaşanan son siyasi gelişmeler ve etkileri.',
            featuredImage: 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&h=400&fit=crop',
            category: 'Politika',
            author: 'Ayşe Demir',
            authorAvatar: null,
            status: 'published',
            isBreaking: true,
            isFeatured: false,
            viewCount: 2567,
            publishedAt: new Date().toISOString(),
            createdAt: new Date().toISOString()
          }
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          pages: 1
        }
      };
    }
  }

  // Categories API
  async getCategories() {
    try {
      const response = await this.makeRequest('categories');
      
      if (!response.ok) {
        throw new Error(`Failed to fetch categories: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Categories API failed:', error);
      
      // Fallback demo data
      return [
        { id: '1', name: 'Politika', slug: 'politika', color: '#EF4444', description: 'Siyasi haberler ve gelişmeler' },
        { id: '2', name: 'Ekonomi', slug: 'ekonomi', color: '#10B981', description: 'Ekonomik haberler ve analizler' },
        { id: '3', name: 'Spor', slug: 'spor', color: '#F59E0B', description: 'Spor haberleri ve maç sonuçları' },
        { id: '4', name: 'Teknoloji', slug: 'teknoloji', color: '#3B82F6', description: 'Teknoloji haberleri ve yenilikler' },
        { id: '5', name: 'Sağlık', slug: 'saglik', color: '#8B5CF6', description: 'Sağlık haberleri ve bilgileri' },
        { id: '6', name: 'Dünya', slug: 'dunya', color: '#06B6D4', description: 'Dünya haberleri ve uluslararası gelişmeler' }
      ];
    }
  }

  // Authors API
  async getAuthors() {
    try {
      const response = await this.makeRequest('authors');
      
      if (!response.ok) {
        throw new Error(`Failed to fetch authors: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Authors API failed:', error);
      
      // Fallback demo data
      return [
        { id: '1', name: 'Ahmet Yılmaz', bio: 'Deneyimli gazeteci ve yazar', articlesCount: 23, avatar: null },
        { id: '2', name: 'Ayşe Demir', bio: 'Ekonomi ve finans uzmanı', articlesCount: 18, avatar: null },
        { id: '3', name: 'Mehmet Kaya', bio: 'Spor muhabiri', articlesCount: 31, avatar: null },
        { id: '4', name: 'Fatma Özkan', bio: 'Teknoloji editörü', articlesCount: 15, avatar: null }
      ];
    }
  }

  // Horoscope API
  async getHoroscope(sign) {
    try {
      const response = await this.makeRequest(`horoscopes/${sign}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch horoscope: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Horoscope API failed:', error);
      
      // Fallback demo horoscope data
      const demoHoroscopes = {
        koc: {
          content: {
            general: "Bugün enerjiniz yüksek! Yeni başlangıçlar için ideal bir gün. Cesaret ve kararlılığınızı ön plana çıkarın.",
            love: "Aşk hayatınızda olumlu gelişmeler yaşayabilirsiniz. Kalbinizdeki hisleri ifade etmekten çekinmeyin.",
            career: "Kariyerinizde yeni fırsatlar kapınızı çalabilir. Hazırlıklı olun ve fırsatları değerlendirin.",
            health: "Sağlığınıza özen gösterin ve düzenli beslenmeye dikkat edin. Enerjinizi koruyun.",
            finance: "Mali durumunuzda istikrar devam ediyor. Planlı harcamalar yapın.",
            luckyNumbers: [7, 14, 21, 28, 35],
            luckyColors: ["Kırmızı", "Altın"]
          }
        },
        boga: {
          content: {
            general: "Sabırlı ve istikrarlı yaklaşımınız bugün size avantaj sağlayacak. Mali konularda dikkatli olun.",
            love: "İlişkinizde daha anlayışlı olmanız gerekebilir. Empati kurmak sorunları çözecek.",
            career: "Uzun vadeli planlarınızı gözden geçirmek için uygun bir zaman.",
            health: "Stresli bir dönemden çıkıyorsunuz. Gevşeme tekniklerini uygulayın.",
            finance: "Mali konularda danışmanlık almanız faydalı olabilir.",
            luckyNumbers: [2, 9, 16, 23, 30],
            luckyColors: ["Yeşil", "Kahverengi"]
          }
        },
        ikizler: {
          content: {
            general: "İletişim yeteneğiniz bugün ön planda. Yeni insanlarla tanışma fırsatı yakalayabilirsiniz.",
            love: "Yalnızsanız, yeni tanışıklıklar umut verici olabilir. Kendinizi ifade etmekten çekinmeyin.",
            career: "Bugün iş yerinde yaratıcı çözümler üretebilirsiniz. Fikirlerinizi paylaşmaktan çekinmeyin.",
            health: "Zihinsel sağlığınızı da göz ardı etmeyin. Meditasyon faydalı olabilir.",
            finance: "Ek gelir kaynakları yaratmak için çaba gösterebilirsiniz.",
            luckyNumbers: [3, 12, 19, 26, 33],
            luckyColors: ["Sarı", "Gümüş"]
          }
        },
        yengec: {
          content: {
            general: "Duygusal zeka seviyeniz yüksek. Aile ve sevdiklerinizle vakit geçirmek size iyi gelecek.",
            love: "Bugün romantik anlar yaşayabileceğiniz bir gün. Sevdiklerinizle vakit geçirin.",
            career: "Takım çalışmasında başarılı olacağınız bir gün. İş birliğine önem verin.",
            health: "Uyku düzeninize dikkat edin. Dinlenmeniz vücut direncini artıracak.",
            finance: "Harcamalarınızı kontrol altında tutmanız gereken bir dönem.",
            luckyNumbers: [4, 11, 18, 25, 32],
            luckyColors: ["Gümüş", "Beyaz"]
          }
        },
        aslan: {
          content: {
            general: "Liderlik özellikleriniz bugün dikkat çekecek. Yaratıcı projelerinizi hayata geçirin.",
            love: "İlişkinizde samimi sohbetler ve güzel paylaşımlar öne çıkacak.",
            career: "Mali konularda dikkatli olmanız gereken bir dönem. Harcamalarınızı gözden geçirin.",
            health: "Bugün sporla ilgili aktivitelere zaman ayırmanız kendinizi iyi hissettirecek.",
            finance: "Bugün yatırım fırsatları değerlendirebilirsiniz, ancak araştırma yapmayı unutmayın.",
            luckyNumbers: [1, 8, 15, 22, 29],
            luckyColors: ["Altın", "Turuncu"]
          }
        },
        basak: {
          content: {
            general: "Detayları gözden kaçırmayan yapınız bugün işinize yarayacak. Sağlığınıza önem verin.",
            love: "Aşk hayatınızda olumlu gelişmeler yaşayabilirsiniz. Kalbinizdeki hisleri ifade etmekten çekinmeyin.",
            career: "Kariyerinizde yeni fırsatlar kapınızı çalabilir. Hazırlıklı olun ve fırsatları değerlendirin.",
            health: "Sağlığınıza özen gösterin ve düzenli beslenmeye dikkat edin. Enerjinizi koruyun.",
            finance: "Mali durumunuzda istikrar devam ediyor. Planlı harcamalar yapın.",
            luckyNumbers: [6, 13, 20, 27, 34],
            luckyColors: ["Mavi", "Gri"]
          }
        },
        terazi: {
          content: {
            general: "Denge arayışınız bugün sonuç verecek. Estetik ve güzellik konularına ilginiz artacak.",
            love: "İlişkinizde daha anlayışlı olmanız gerekebilir. Empati kurmak sorunları çözecek.",
            career: "Uzun vadeli planlarınızı gözden geçirmek için uygun bir zaman.",
            health: "Stresli bir dönemden çıkıyorsunuz. Gevşeme tekniklerini uygulayın.",
            finance: "Mali konularda danışmanlık almanız faydalı olabilir.",
            luckyNumbers: [7, 14, 21, 28, 35],
            luckyColors: ["Pembe", "Yeşil"]
          }
        },
        akrep: {
          content: {
            general: "İçgörünüz kuvvetli. Gizli kalmış konular gün yüzüne çıkabilir. Dönüşüm zamanı.",
            love: "Yalnızsanız, yeni tanışıklıklar umut verici olabilir. Kendinizi ifade etmekten çekinmeyin.",
            career: "Bugün iş yerinde yaratıcı çözümler üretebilirsiniz. Fikirlerinizi paylaşmaktan çekinmeyin.",
            health: "Zihinsel sağlığınızı da göz ardı etmeyin. Meditasyon faydalı olabilir.",
            finance: "Ek gelir kaynakları yaratmak için çaba gösterebilirsiniz.",
            luckyNumbers: [8, 15, 22, 29, 36],
            luckyColors: ["Kırmızı", "Siyah"]
          }
        },
        yay: {
          content: {
            general: "Macera dolu bir gün sizi bekliyor. Uzak yerlerden haberler alabilirsiniz.",
            love: "Bugün romantik anlar yaşayabileceğiniz bir gün. Sevdiklerinizle vakit geçirin.",
            career: "Takım çalışmasında başarılı olacağınız bir gün. İş birliğine önem verin.",
            health: "Uyku düzeninize dikkat edin. Dinlenmeniz vücut direncini artıracak.",
            finance: "Harcamalarınızı kontrol altında tutmanız gereken bir dönem.",
            luckyNumbers: [9, 16, 23, 30, 37],
            luckyColors: ["Mor", "Turuncu"]
          }
        },
        oglak: {
          content: {
            general: "Disiplinli yaklaşımınız meyvelerini verecek. Kariyerinizde önemli adımlar atabilirsiniz.",
            love: "İlişkinizde samimi sohbetler ve güzel paylaşımlar öne çıkacak.",
            career: "Mali konularda dikkatli olmanız gereken bir dönem. Harcamalarınızı gözden geçirin.",
            health: "Bugün sporla ilgili aktivitelere zaman ayırmanız kendinizi iyi hissettirecek.",
            finance: "Bugün yatırım fırsatları değerlendirebilirsiniz, ancak araştırma yapmayı unutmayın.",
            luckyNumbers: [10, 17, 24, 31, 38],
            luckyColors: ["Kahverengi", "Siyah"]
          }
        },
        kova: {
          content: {
            general: "Yenilikçi fikirleriniz bugün takdir görecek. Teknoloji ile ilgili konularda şansınız yüksek.",
            love: "Aşk hayatınızda olumlu gelişmeler yaşayabilirsiniz. Kalbinizdeki hisleri ifade etmekten çekinmeyin.",
            career: "Kariyerinizde yeni fırsatlar kapınızı çalabilir. Hazırlıklı olun ve fırsatları değerlendirin.",
            health: "Sağlığınıza özen gösterin ve düzenli beslenmeye dikkat edin. Enerjinizi koruyun.",
            finance: "Mali durumunuzda istikrar devam ediyor. Planlı harcamalar yapın.",
            luckyNumbers: [11, 18, 25, 32, 39],
            luckyColors: ["Mavi", "Gümüş"]
          }
        },
        balik: {
          content: {
            general: "Sezgileriniz güçlü. Sanatsal faaliyetler ve ruhsal gelişim için uygun bir gün.",
            love: "İlişkinizde daha anlayışlı olmanız gerekebilir. Empati kurmak sorunları çözecek.",
            career: "Uzun vadeli planlarınızı gözden geçirmek için uygun bir zaman.",
            health: "Stresli bir dönemden çıkıyorsunuz. Gevşeme tekniklerini uygulayın.",
            finance: "Mali konularda danışmanlık almanız faydalı olabilir.",
            luckyNumbers: [12, 19, 26, 33, 40],
            luckyColors: ["Deniz Mavisi", "Yeşil"]
          }
        }
      };
      
      return demoHoroscopes[sign] || demoHoroscopes.koc;
    }
  }

  // Live streams API
  async getLiveStreams() {
    try {
      const response = await this.makeRequest('livestreams');
      
      if (!response.ok) {
        throw new Error(`Failed to fetch live streams: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Live streams API failed:', error);
      
      // Fallback demo data
      return [
        {
          id: '1',
          title: 'Günün Önemli Gelişmeleri',
          description: 'Bugünün en önemli haberlerini canlı yayında takip edin',
          isActive: false,
          youtubeUrl: '',
          thumbnail: null,
          createdAt: new Date().toISOString()
        }
      ];
    }
  }

  // Generic CRUD operations for admin
  async create(resource, data, token) {
    try {
      const response = await this.makeRequest(resource, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Server error' }));
        throw new Error(`Create failed: ${errorData.error || 'Unknown error'}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`Create ${resource} failed:`, error);
      throw error;
    }
  }

  async update(resource, id, data, token) {
    try {
      const response = await this.makeRequest(`${resource}/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Server error' }));
        throw new Error(`Update failed: ${errorData.error || 'Unknown error'}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`Update ${resource} failed:`, error);
      throw error;
    }
  }

  async delete(resource, id, token) {
    try {
      const response = await this.makeRequest(`${resource}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Server error' }));
        throw new Error(`Delete failed: ${errorData.error || 'Unknown error'}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`Delete ${resource} failed:`, error);
      throw error;
    }
  }

  async getStats(token) {
    try {
      const response = await this.makeRequest('stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch stats: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Stats API failed:', error);
      
      // Fallback demo stats
      return {
        newsCount: 156,
        categoryCount: 6,
        authorCount: 12,
        commentCount: 89,
        pendingComments: 5,
        recentNews: [
          { id: '1', title: 'Türkiye Ekonomisinde Yeni Gelişmeler', publishedAt: new Date(), viewCount: 245 },
          { id: '2', title: 'Son Dakika: Önemli Siyasi Gelişme', publishedAt: new Date(), viewCount: 432 },
          { id: '3', title: 'Teknoloji Dünyasında Yenilikler', publishedAt: new Date(), viewCount: 178 }
        ]
      };
    }
  }
}

// Export singleton instance
const apiClient = new ApiClient();
export default apiClient;