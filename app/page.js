'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, Eye, User, Play, Star, TrendingUp } from 'lucide-react';
import apiClient from '../lib/api-client';
import { newsAggregator, NEWS_CATEGORIES, CATEGORY_CONFIG } from '../lib/news-aggregator';

// Turkish zodiac signs
const ZODIAC_SIGNS = [
  { value: 'koc', name: 'Koç', symbol: '♈' },
  { value: 'boga', name: 'Boğa', symbol: '♉' },
  { value: 'ikizler', name: 'İkizler', symbol: '♊' },
  { value: 'yengec', name: 'Yengeç', symbol: '♋' },
  { value: 'aslan', name: 'Aslan', symbol: '♌' },
  { value: 'basak', name: 'Başak', symbol: '♍' },
  { value: 'terazi', name: 'Terazi', symbol: '♎' },
  { value: 'akrep', name: 'Akrep', symbol: '♏' },
  { value: 'yay', name: 'Yay', symbol: '♐' },
  { value: 'oglak', name: 'Oğlak', symbol: '♑' },
  { value: 'kova', name: 'Kova', symbol: '♒' },
  { value: 'balik', name: 'Balık', symbol: '♓' }
];

export default function HomePage() {
  const [breakingNews, setBreakingNews] = useState([]);
  const [featuredNews, setFeaturedNews] = useState([]);
  const [recentNews, setRecentNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [liveStream, setLiveStream] = useState(null);
  const [selectedHoroscope, setSelectedHoroscope] = useState(null);
  const [loading, setLoading] = useState(true);

  const [externalNews, setExternalNews] = useState({});
  const [loadingExternal, setLoadingExternal] = useState(false);

  useEffect(() => {
    fetchHomeData();
    fetchExternalNews();
  }, []);

  const fetchExternalNews = async () => {
    try {
      setLoadingExternal(true);
      
      // Her kategoriden 3'er haber al
      const allNewsResponse = await fetch('/api/external-news/all?limit=3');
      if (allNewsResponse.ok) {
        const externalData = await allNewsResponse.json();
        setExternalNews(externalData);
      }
    } catch (error) {
      console.error('Error fetching external news:', error);
    } finally {
      setLoadingExternal(false);
    }
  };

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data using the new API client with fallbacks
      const [
        categoriesData,
        authorsData,
        breakingData,
        featuredData,
        recentData,
        liveStreamData
      ] = await Promise.all([
        apiClient.getCategories(),
        apiClient.getAuthors(),
        apiClient.getNews({ breaking: 'true', limit: 3 }),
        apiClient.getNews({ featured: 'true', limit: 6 }),
        apiClient.getNews({ limit: 8 }),
        apiClient.getLiveStreams()
      ]);

      setCategories(categoriesData);
      setAuthors(authorsData);
      setBreakingNews(breakingData.news || []);
      setFeaturedNews(featuredData.news || []);
      setRecentNews(recentData.news || []);
      
      // Find active live stream
      const activeStream = liveStreamData.find(stream => stream.isActive);
      setLiveStream(activeStream);
      
    } catch (error) {
      console.error('Error fetching data:', error);
      // API client will automatically provide fallback data
    } finally {
      setLoading(false);
    }
  };

  const fetchHoroscope = async (sign) => {
    try {
      const data = await apiClient.getHoroscope(sign);
      setSelectedHoroscope({ sign, data });
    } catch (error) {
      console.error('Error fetching horoscope:', error);
      // API client handles fallback automatically
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-red-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Modern Logo */}
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-xl shadow-xl">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Modern geometric design */}
                    <rect width="48" height="48" rx="12" fill="url(#modernGradient1)"/>
                    
                    {/* Stylized "D" for Değişim */}
                    <path d="M12 14h8c6 0 10 4 10 10s-4 10-10 10h-8V14z" fill="white"/>
                    <path d="M16 18v12h4c3.5 0 6-2.5 6-6s-2.5-6-6-6h-4z" fill="url(#modernGradient2)"/>
                    
                    {/* News elements */}
                    <rect x="32" y="16" width="8" height="2" rx="1" fill="white"/>
                    <rect x="32" y="20" width="6" height="2" rx="1" fill="white"/>
                    <rect x="32" y="24" width="8" height="2" rx="1" fill="white"/>
                    <rect x="32" y="28" width="5" height="2" rx="1" fill="white"/>
                    
                    {/* Modern accent */}
                    <circle cx="36" cy="36" r="3" fill="white"/>
                    <circle cx="36" cy="36" r="1.5" fill="url(#modernGradient3)"/>
                    
                    <defs>
                      <linearGradient id="modernGradient1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#DC2626"/>
                        <stop offset="1" stopColor="#B91C1C"/>
                      </linearGradient>
                      <linearGradient id="modernGradient2" x1="16" y1="18" x2="26" y2="30" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#DC2626"/>
                        <stop offset="1" stopColor="#7F1D1D"/>
                      </linearGradient>
                      <linearGradient id="modernGradient3" x1="34" y1="34" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#EF4444"/>
                        <stop offset="1" stopColor="#DC2626"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <div>
                  <h1 className="text-5xl font-black tracking-tight">DEĞİŞİM</h1>
                  <p className="text-red-100 text-sm font-medium tracking-wide">Modern Haber Platformu</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-red-100 text-sm font-medium">{formatDate(new Date())}</p>
              <p className="text-red-200 text-xs">{formatTime(new Date())}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b-2 border-red-600 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center space-x-8 py-4">
            {/* Small logo for navigation */}
            <div className="flex items-center gap-2">
              <svg width="28" height="28" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="48" height="48" rx="12" fill="url(#navModernGradient1)"/>
                <path d="M12 14h8c6 0 10 4 10 10s-4 10-10 10h-8V14z" fill="white"/>
                <path d="M16 18v12h4c3.5 0 6-2.5 6-6s-2.5-6-6-6h-4z" fill="url(#navModernGradient2)"/>
                <rect x="32" y="16" width="8" height="2" rx="1" fill="white"/>
                <rect x="32" y="20" width="6" height="2" rx="1" fill="white"/>
                <rect x="32" y="24" width="8" height="2" rx="1" fill="white"/>
                <rect x="32" y="28" width="5" height="2" rx="1" fill="white"/>
                <circle cx="36" cy="36" r="3" fill="white"/>
                <circle cx="36" cy="36" r="1.5" fill="url(#navModernGradient3)"/>
                <defs>
                  <linearGradient id="navModernGradient1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#DC2626"/>
                    <stop offset="1" stopColor="#B91C1C"/>
                  </linearGradient>
                  <linearGradient id="navModernGradient2" x1="16" y1="18" x2="26" y2="30" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#DC2626"/>
                    <stop offset="1" stopColor="#7F1D1D"/>
                  </linearGradient>
                  <linearGradient id="navModernGradient3" x1="34" y1="34" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#EF4444"/>
                    <stop offset="1" stopColor="#DC2626"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <a href="/" className="font-bold text-red-600 hover:text-red-700 transition-colors">
              Ana Sayfa
            </a>
            {/* Otomatik Haber Kategorileri */}
            {Object.entries(NEWS_CATEGORIES).slice(0, 6).map(([key, value]) => {
              const config = CATEGORY_CONFIG[value];
              return (
                <a
                  key={value}
                  href={`/kategori/${value}`}
                  className="text-gray-700 hover:text-red-600 transition-colors font-medium flex items-center gap-1"
                >
                  <span className="text-sm">{config?.icon}</span>
                  {config?.name}
                </a>
              );
            })}
            <a href="/admin" className="text-gray-700 hover:text-red-600 transition-colors font-medium">
              Yönetim
            </a>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Breaking News */}
            {breakingNews.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="h-6 w-6 text-red-600" />
                  <h2 className="text-3xl font-black text-red-600 tracking-tight">SON DAKİKA</h2>
                  <div className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                    CANLI
                  </div>
                </div>
                <div className="grid gap-4">
                  {breakingNews.map((news) => (
                    <Card key={news.id} className="border-l-4 border-l-red-600 shadow-lg hover:shadow-xl transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          {news.featuredImage && (
                            <img
                              src={news.featuredImage}
                              alt={news.title}
                              className="w-32 h-32 object-cover rounded-lg shadow-md"
                            />
                          )}
                          <div className="flex-1">
                            <h3 className="font-black text-xl mb-3 text-gray-900 hover:text-red-600 cursor-pointer transition-colors">
                              {news.title}
                            </h3>
                            <p className="text-gray-600 text-sm mb-3 leading-relaxed">
                              {news.summary || news.content.substring(0, 150) + '...'}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1 font-medium">
                                <User className="h-3 w-3" />
                                {news.author}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatTime(news.publishedAt || news.createdAt)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {news.viewCount}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Live Stream */}
            {liveStream && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Play className="h-5 w-5 text-red-500" />
                  <h2 className="text-2xl font-bold">Canlı Yayın</h2>
                  <Badge variant="destructive" className="animate-pulse">CANLI</Badge>
                </div>
                <Card>
                  <CardContent className="p-0">
                    <div className="aspect-video bg-black rounded-lg overflow-hidden">
                      {liveStream.youtubeUrl ? (
                        <iframe
                          src={liveStream.youtubeUrl.replace('watch?v=', 'embed/')}
                          className="w-full h-full"
                          frameBorder="0"
                          allowFullScreen
                          title={liveStream.title}
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-white">
                          <div className="text-center">
                            <Play className="h-16 w-16 mx-auto mb-4" />
                            <p className="text-lg">{liveStream.title}</p>
                            <p className="text-sm opacity-75">{liveStream.description}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* Featured News */}
            {featuredNews.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <h2 className="text-2xl font-bold">Öne Çıkan Haberler</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  {featuredNews.map((news) => (
                    <Card key={news.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-0">
                        {news.featuredImage && (
                          <img
                            src={news.featuredImage}
                            alt={news.title}
                            className="w-full h-48 object-cover rounded-t-lg"
                          />
                        )}
                        <div className="p-4">
                          <Badge variant="secondary" className="mb-2">
                            {news.category}
                          </Badge>
                          <h3 className="font-bold text-lg mb-2 hover:text-primary cursor-pointer">
                            {news.title}
                          </h3>
                          <p className="text-muted-foreground text-sm mb-3">
                            {news.summary || news.content.substring(0, 120) + '...'}
                          </p>
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {news.author}
                            </span>
                            <span>{formatDate(news.publishedAt || news.createdAt)}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Otomatik Güncel Haberler */}
            {!loadingExternal && Object.keys(externalNews).length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-6 w-6 text-red-600" />
                    <h2 className="text-3xl font-black text-red-600 tracking-tight">7/24 GÜNCEL HABERLER</h2>
                    <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                      CANLI
                    </div>
                  </div>
                  <button 
                    onClick={fetchExternalNews}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                  >
                    Haberleri Yenile
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries(externalNews).map(([categoryKey, categoryData]) => {
                    if (!categoryData.news || categoryData.news.length === 0) return null;
                    
                    const config = CATEGORY_CONFIG[categoryKey];
                    const latestNews = categoryData.news[0]; // En son haber
                    
                    return (
                      <Card key={categoryKey} className="hover:shadow-lg transition-shadow group border-l-4" style={{ borderLeftColor: config?.color }}>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{config?.icon}</span>
                              <CardTitle className="text-lg" style={{ color: config?.color }}>
                                {config?.name}
                              </CardTitle>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {categoryData.news.length} haber
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          {latestNews.featuredImage && (
                            <img
                              src={latestNews.featuredImage}
                              alt={latestNews.title}
                              className="w-full h-32 object-cover rounded-lg mb-3"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          )}
                          
                          <h3 className="font-bold text-sm mb-2 group-hover:text-red-600 transition-colors line-clamp-2">
                            {latestNews.title}
                          </h3>
                          
                          <p className="text-gray-600 text-xs mb-3 line-clamp-2">
                            {latestNews.summary}
                          </p>
                          
                          <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                            <span>{latestNews.source || 'Haber Kaynağı'}</span>
                            <span>{formatTime(latestNews.publishedAt || latestNews.createdAt)}</span>
                          </div>
                          
                          <a 
                            href={`/kategori/${categoryKey}`}
                            className="block bg-red-600 text-white text-center py-2 rounded-lg hover:bg-red-700 transition-colors text-xs font-medium"
                          >
                            Tüm {config?.name} Haberlerini Gör →
                          </a>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Recent News */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Son Haberler</h2>
              <div className="grid gap-4">
                {recentNews.map((news) => (
                  <Card key={news.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {news.featuredImage && (
                          <img
                            src={news.featuredImage}
                            alt={news.title}
                            className="w-20 h-20 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" style={{ borderColor: categories.find(c => c.id === news.categoryId)?.color }}>
                              {news.category}
                            </Badge>
                          </div>
                          <h3 className="font-semibold mb-2 hover:text-primary cursor-pointer">
                            {news.title}
                          </h3>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {news.author}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(news.publishedAt || news.createdAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {news.viewCount}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Horoscopes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Günlük Burçlar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {ZODIAC_SIGNS.map((sign) => (
                    <Button
                      key={sign.value}
                      variant="ghost"
                      size="sm"
                      className="flex flex-col items-center p-2 h-auto"
                      onClick={() => fetchHoroscope(sign.value)}
                    >
                      <span className="text-lg">{sign.symbol}</span>
                      <span className="text-xs">{sign.name}</span>
                    </Button>
                  ))}
                </div>
                
                {selectedHoroscope && (
                  <div className="border-t pt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">
                        {ZODIAC_SIGNS.find(s => s.value === selectedHoroscope.sign)?.symbol}
                      </span>
                      <h4 className="font-semibold">
                        {ZODIAC_SIGNS.find(s => s.value === selectedHoroscope.sign)?.name}
                      </h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {selectedHoroscope.data.content?.general || 'Günlük burç yorumu henüz hazırlanmadı.'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Popular Authors */}
            {authors.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Popüler Yazarlar</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {authors.slice(0, 5).map((author) => (
                      <div key={author.id} className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                          {author.avatar ? (
                            <img src={author.avatar} alt={author.name} className="w-full h-full rounded-full object-cover" />
                          ) : (
                            author.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{author.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {author.articlesCount} yazı
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Kategoriler</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <a
                      key={category.id}
                      href={`/kategori/${category.slug}`}
                      className="block p-2 rounded hover:bg-secondary transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        ></span>
                        <span className="flex-1 ml-3 text-sm">{category.name}</span>
                      </div>
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <svg width="36" height="36" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="48" height="48" rx="12" fill="url(#footerModernGradient1)"/>
                  <path d="M12 14h8c6 0 10 4 10 10s-4 10-10 10h-8V14z" fill="white"/>
                  <path d="M16 18v12h4c3.5 0 6-2.5 6-6s-2.5-6-6-6h-4z" fill="url(#footerModernGradient2)"/>
                  <rect x="32" y="16" width="8" height="2" rx="1" fill="white"/>
                  <rect x="32" y="20" width="6" height="2" rx="1" fill="white"/>
                  <rect x="32" y="24" width="8" height="2" rx="1" fill="white"/>
                  <rect x="32" y="28" width="5" height="2" rx="1" fill="white"/>
                  <circle cx="36" cy="36" r="3" fill="white"/>
                  <circle cx="36" cy="36" r="1.5" fill="url(#footerModernGradient3)"/>
                  <defs>
                    <linearGradient id="footerModernGradient1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#DC2626"/>
                      <stop offset="1" stopColor="#B91C1C"/>
                    </linearGradient>
                    <linearGradient id="footerModernGradient2" x1="16" y1="18" x2="26" y2="30" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#DC2626"/>
                      <stop offset="1" stopColor="#7F1D1D"/>
                    </linearGradient>
                    <linearGradient id="footerModernGradient3" x1="34" y1="34" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#EF4444"/>
                      <stop offset="1" stopColor="#DC2626"/>
                    </linearGradient>
                  </defs>
                </svg>
                <h3 className="font-black text-xl text-white">DEĞİŞİM</h3>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Modern haber ve medya platformu. Güncel haberler, canlı yayın ve daha fazlası.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-red-400">Kategoriler</h4>
              <div className="space-y-2">
                {categories.slice(0, 5).map((category) => (
                  <a
                    key={category.id}
                    href={`/kategori/${category.slug}`}
                    className="block text-sm text-gray-300 hover:text-red-400 transition-colors"
                  >
                    {category.name}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-red-400">Hızlı Bağlantılar</h4>
              <div className="space-y-2">
                <a href="/hakkimizda" className="block text-sm text-gray-300 hover:text-red-400 transition-colors">
                  Hakkımızda
                </a>
                <a href="/iletisim" className="block text-sm text-gray-300 hover:text-red-400 transition-colors">
                  İletişim
                </a>
                <a href="/gizlilik" className="block text-sm text-gray-300 hover:text-red-400 transition-colors">
                  Gizlilik Politikası
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-red-400">İletişim</h4>
              <div className="space-y-2 text-sm text-gray-300">
                <p>Email: info@degisim.com</p>
                <p>Telefon: +90 555 123 45 67</p>
                <p>Adres: İstanbul, Türkiye</p>
              </div>
            </div>
          </div>
          <Separator className="my-8 bg-gray-700" />
          <div className="text-center text-sm text-gray-400">
            <p>&copy; 2024 Değişim. Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}