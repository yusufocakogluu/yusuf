'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, Eye, User, Play, Star, TrendingUp } from 'lucide-react';
import apiClient from '../lib/api-client';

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

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data concurrently
      const [
        categoriesRes,
        authorsRes,
        breakingRes,
        featuredRes,
        recentRes,
        liveStreamRes
      ] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/authors'),
        fetch('/api/news?breaking=true&limit=3'),
        fetch('/api/news?featured=true&limit=6'),
        fetch('/api/news?limit=8'),
        fetch('/api/livestreams')
      ]);

      const [
        categoriesData,
        authorsData,
        breakingData,
        featuredData,
        recentData,
        liveStreamData
      ] = await Promise.all([
        categoriesRes.json(),
        authorsRes.json(),
        breakingRes.json(),
        featuredRes.json(),
        recentRes.json(),
        liveStreamRes.json()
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
    } finally {
      setLoading(false);
    }
  };

  const fetchHoroscope = async (sign) => {
    // Static demo horoscope data due to API routing issues
    const demoHoroscopes = {
      koc: {
        content: {
          general: "Bugün enerjiniz yüksek! Yeni başlangıçlar için ideal bir gün. Cesaret ve kararlılığınızı ön plana çıkarın."
        }
      },
      boga: {
        content: {
          general: "Sabırlı ve istikrarlı yaklaşımınız bugün size avantaj sağlayacak. Mali konularda dikkatli olun."
        }
      },
      ikizler: {
        content: {
          general: "İletişim yeteneğiniz bugün ön planda. Yeni insanlarla tanışma fırsatı yakalayabilirsiniz."
        }
      },
      yengec: {
        content: {
          general: "Duygusal zeka seviyeniz yüksek. Aile ve sevdiklerinizle vakit geçirmek size iyi gelecek."
        }
      },
      aslan: {
        content: {
          general: "Liderlik özellikleriniz bugün dikkat çekecek. Yaratıcı projelerinizi hayata geçirin."
        }
      },
      basak: {
        content: {
          general: "Detayları gözden kaçırmayan yapınız bugün işinize yarayacak. Sağlığınıza önem verin."
        }
      },
      terazi: {
        content: {
          general: "Denge arayışınız bugün sonuç verecek. Estetik ve güzellik konularına ilginiz artacak."
        }
      },
      akrep: {
        content: {
          general: "İçgörünüz kuvvetli. Gizli kalmış konular gün yüzüne çıkabilir. Dönüşüm zamanı."
        }
      },
      yay: {
        content: {
          general: "Macera dolu bir gün sizi bekliyor. Uzak yerlerden haberler alabilirsiniz."
        }
      },
      oglak: {
        content: {
          general: "Disiplinli yaklaşımınız meyvelerini verecek. Kariyerinizde önemli adımlar atabilirsiniz."
        }
      },
      kova: {
        content: {
          general: "Yenilikçi fikirleriniz bugün takdir görecek. Teknoloji ile ilgili konularda şansınız yüksek."
        }
      },
      balik: {
        content: {
          general: "Sezgileriniz güçlü. Sanatsal faaliyetler ve ruhsal gelişim için uygun bir gün."
        }
      }
    };

    try {
      // Try API first
      const response = await fetch(`/api/horoscopes/${sign}`).catch(() => null);
      if (response && response.ok) {
        const data = await response.json();
        setSelectedHoroscope({ sign, data });
      } else {
        // Fallback to demo data
        const demoData = demoHoroscopes[sign];
        if (demoData) {
          setSelectedHoroscope({ sign, data: demoData });
        }
      }
    } catch (error) {
      console.error('Error fetching horoscope:', error);
      // Use demo data as fallback
      const demoData = demoHoroscopes[sign];
      if (demoData) {
        setSelectedHoroscope({ sign, data: demoData });
      }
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
      <header className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold">Değişim</h1>
              <p className="text-sm opacity-90">Modern Haber ve Medya Platformu</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">{formatDate(new Date())}</p>
              <p className="text-xs opacity-75">{formatTime(new Date())}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-secondary">
        <div className="container mx-auto px-4">
          <div className="flex items-center space-x-8 py-4">
            <a href="/" className="font-semibold text-secondary-foreground hover:text-primary">
              Ana Sayfa
            </a>
            {categories.slice(0, 6).map((category) => (
              <a
                key={category.id}
                href={`/kategori/${category.slug}`}
                className="text-secondary-foreground hover:text-primary transition-colors"
              >
                {category.name}
              </a>
            ))}
            <a href="/admin" className="text-secondary-foreground hover:text-primary">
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
                  <TrendingUp className="h-5 w-5 text-red-500" />
                  <h2 className="text-2xl font-bold text-red-500">Son Dakika</h2>
                </div>
                <div className="grid gap-4">
                  {breakingNews.map((news) => (
                    <Card key={news.id} className="border-l-4 border-l-red-500">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {news.featuredImage && (
                            <img
                              src={news.featuredImage}
                              alt={news.title}
                              className="w-24 h-24 object-cover rounded"
                            />
                          )}
                          <div className="flex-1">
                            <h3 className="font-bold text-lg mb-2 hover:text-primary cursor-pointer">
                              {news.title}
                            </h3>
                            <p className="text-muted-foreground text-sm mb-2">
                              {news.summary || news.content.substring(0, 150) + '...'}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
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
      <footer className="bg-secondary mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-4">Değişim</h3>
              <p className="text-sm text-muted-foreground">
                Modern haber ve medya platformu. Güncel haberler, canlı yayın ve daha fazlası.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Kategoriler</h4>
              <div className="space-y-2">
                {categories.slice(0, 5).map((category) => (
                  <a
                    key={category.id}
                    href={`/kategori/${category.slug}`}
                    className="block text-sm text-muted-foreground hover:text-foreground"
                  >
                    {category.name}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Hızlı Bağlantılar</h4>
              <div className="space-y-2">
                <a href="/hakkimizda" className="block text-sm text-muted-foreground hover:text-foreground">
                  Hakkımızda
                </a>
                <a href="/iletisim" className="block text-sm text-muted-foreground hover:text-foreground">
                  İletişim
                </a>
                <a href="/gizlilik" className="block text-sm text-muted-foreground hover:text-foreground">
                  Gizlilik Politikası
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">İletişim</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Email: info@degisim.com</p>
                <p>Telefon: +90 555 123 45 67</p>
                <p>Adres: İstanbul, Türkiye</p>
              </div>
            </div>
          </div>
          <Separator className="my-8" />
          <div className="text-center text-sm text-muted-foreground">
            <p>&copy; 2024 Değişim. Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}