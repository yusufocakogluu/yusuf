'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, Eye, User, TrendingUp, RefreshCw, ArrowLeft } from 'lucide-react';
import { CATEGORY_CONFIG, NEWS_CATEGORIES } from '../../../lib/news-aggregator';

export default function CategoryPage() {
  const params = useParams();
  const slug = params?.slug;
  
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Kategori bilgisini al
  const categoryConfig = CATEGORY_CONFIG[slug] || null;
  
  useEffect(() => {
    if (slug && categoryConfig) {
      fetchCategoryNews();
    }
  }, [slug, page]);

  const fetchCategoryNews = async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/external-news/${slug}?page=${page}&limit=12${forceRefresh ? '&refresh=true' : ''}`);
      
      if (!response.ok) {
        throw new Error('Haberler yüklenemedi');
      }
      
      const data = await response.json();
      setNews(data.news || []);
      setTotalPages(data.pagination?.pages || 1);
      setLastUpdated(data.lastUpdated);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Önce cache'i temizle
      await fetch('/api/external-news/refresh');
      // Sonra sayfayı yenile
      await fetchCategoryNews(true);
    } catch (err) {
      setError('Haberler yenilenemedi');
    } finally {
      setRefreshing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Bilinmeyen tarih';
    
    try {
      return new Date(dateString).toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Bilinmeyen tarih';
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    
    try {
      const now = new Date();
      const publishDate = new Date(dateString);
      const diffInMinutes = Math.floor((now - publishDate) / (1000 * 60));
      
      if (diffInMinutes < 1) return 'Şimdi';
      if (diffInMinutes < 60) return `${diffInMinutes} dakika önce`;
      
      const diffInHours = Math.floor(diffInMinutes / 60);
      if (diffInHours < 24) return `${diffInHours} saat önce`;
      
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} gün önce`;
    } catch {
      return '';
    }
  };

  if (!categoryConfig) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Kategori Bulunamadı</h1>
          <p className="text-gray-600 mb-8">Aradığınız kategori mevcut değil.</p>
          <Button onClick={() => window.location.href = '/'} className="bg-red-600 hover:bg-red-700">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Ana Sayfaya Dön
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-red-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => window.location.href = '/'}
                className="text-white hover:bg-red-700"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Geri
              </Button>
              <div className="flex items-center gap-3">
                <span className="text-4xl">{categoryConfig.icon}</span>
                <div>
                  <h1 className="text-4xl font-black">{categoryConfig.name.toUpperCase()} HABERLERİ</h1>
                  <p className="text-red-100 text-sm">7/24 Güncel Haberler</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleRefresh}
                disabled={refreshing}
                className="text-white hover:bg-red-700"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Yenileniyor...' : 'Yenile'}
              </Button>
              {lastUpdated && (
                <div className="text-right text-sm">
                  <p className="text-red-100">Son Güncelleme</p>
                  <p className="text-red-200 text-xs">{formatDate(lastUpdated)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700 font-medium mb-4">Haberler yüklenirken bir hata oluştu:</p>
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={() => fetchCategoryNews()} className="bg-red-600 hover:bg-red-700">
              Tekrar Dene
            </Button>
          </div>
        )}

        {!loading && !error && news.length === 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
            <p className="text-blue-700 font-medium mb-4">Bu kategoride henüz haber bulunmuyor.</p>
            <Button onClick={handleRefresh} className="bg-blue-600 hover:bg-blue-700">
              Haberleri Yenile
            </Button>
          </div>
        )}

        {!loading && !error && news.length > 0 && (
          <>
            {/* Son Dakika Haberleri */}
            {news.filter(n => n.isBreaking).length > 0 && (
              <section className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="h-6 w-6 text-red-600" />
                  <h2 className="text-2xl font-black text-red-600">SON DAKİKA</h2>
                  <Badge variant="destructive" className="animate-pulse">CANLI</Badge>
                </div>
                <div className="grid gap-4">
                  {news.filter(n => n.isBreaking).slice(0, 3).map((article) => (
                    <Card key={article.id} className="border-l-4 border-l-red-600 shadow-lg hover:shadow-xl transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          {article.featuredImage && (
                            <img
                              src={article.featuredImage}
                              alt={article.title}
                              className="w-32 h-32 object-cover rounded-lg shadow-md"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          )}
                          <div className="flex-1">
                            <h3 className="font-black text-xl mb-3 text-gray-900 hover:text-red-600 cursor-pointer transition-colors">
                              {article.title}
                            </h3>
                            <p className="text-gray-600 text-sm mb-3 leading-relaxed">
                              {article.summary}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1 font-medium">
                                <User className="h-3 w-3" />
                                {article.source || article.author}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatTimeAgo(article.publishedAt)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {article.viewCount || 0}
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

            <Separator className="my-8" />

            {/* Tüm Haberler */}
            <section>
              <h2 className="text-2xl font-bold mb-6" style={{ color: categoryConfig.color }}>
                Tüm {categoryConfig.name} Haberleri
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {news.map((article) => (
                  <Card key={article.id} className="hover:shadow-lg transition-shadow group">
                    <div className="relative">
                      {article.featuredImage && (
                        <img
                          src={article.featuredImage}
                          alt={article.title}
                          className="w-full h-48 object-cover rounded-t-lg"
                          onError={(e) => { 
                            e.target.src = `https://via.placeholder.com/400x200/DC2626/FFFFFF?text=${categoryConfig.name}`;
                          }}
                        />
                      )}
                      {article.isBreaking && (
                        <div className="absolute top-2 left-2">
                          <Badge variant="destructive" className="animate-pulse text-xs">
                            SON DAKİKA
                          </Badge>
                        </div>
                      )}
                      {article.isFeatured && (
                        <div className="absolute top-2 right-2">
                          <Badge variant="outline" className="bg-white text-xs">
                            ÖNE ÇIKAN
                          </Badge>
                        </div>
                      )}
                    </div>
                    
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge 
                          variant="secondary" 
                          style={{ backgroundColor: `${categoryConfig.color}20`, color: categoryConfig.color }}
                        >
                          {categoryConfig.icon} {categoryConfig.name}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {formatTimeAgo(article.publishedAt)}
                        </span>
                      </div>
                      
                      <h3 className="font-bold text-lg mb-2 group-hover:text-red-600 transition-colors cursor-pointer line-clamp-2">
                        {article.title}
                      </h3>
                      
                      <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                        {article.summary}
                      </p>
                      
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {article.source || article.author}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {article.viewCount || 0}
                          </span>
                        </div>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(article.publishedAt).split(' ')[0]}
                        </span>
                      </div>
                      
                      {article.metadata?.keywords && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {article.metadata.keywords.slice(0, 3).map((keyword, i) => (
                            <span
                              key={i}
                              className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full"
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-12">
                <Button
                  variant="outline"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="border-red-600 text-red-600 hover:bg-red-50"
                >
                  Önceki
                </Button>
                
                <div className="flex items-center gap-2">
                  {[...Array(totalPages)].map((_, i) => {
                    const pageNumber = i + 1;
                    if (pageNumber === page) {
                      return (
                        <Button
                          key={pageNumber}
                          size="sm"
                          className="bg-red-600 hover:bg-red-700"
                        >
                          {pageNumber}
                        </Button>
                      );
                    }
                    
                    if (Math.abs(pageNumber - page) <= 2) {
                      return (
                        <Button
                          key={pageNumber}
                          variant="outline"
                          size="sm"
                          onClick={() => setPage(pageNumber)}
                          className="border-red-600 text-red-600 hover:bg-red-50"
                        >
                          {pageNumber}
                        </Button>
                      );
                    }
                    
                    return null;
                  })}
                </div>
                
                <Button
                  variant="outline"
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="border-red-600 text-red-600 hover:bg-red-50"
                >
                  Sonraki
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h3 className="font-bold text-lg mb-2">{categoryConfig.name} Haberleri</h3>
            <p className="text-gray-400 text-sm">
              7/24 güncel {categoryConfig.name.toLowerCase()} haberleri ve son dakika gelişmeleri
            </p>
            <div className="flex justify-center items-center gap-4 mt-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => window.location.href = '/'}
                className="text-white hover:bg-gray-800"
              >
                Ana Sayfa
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleRefresh}
                className="text-white hover:bg-gray-800"
              >
                Haberleri Yenile
              </Button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}