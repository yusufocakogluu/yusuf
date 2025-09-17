'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  FileText, 
  Folder, 
  MessageSquare, 
  BarChart3, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  Star,
  TrendingUp,
  Play,
  LogOut
} from 'lucide-react';

// Demo data
const demoStats = {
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

const demoNews = [
  {
    id: '1',
    title: 'Türkiye Ekonomisinde Yeni Gelişmeler Yaşanıyor',
    summary: 'Merkez Bankası\'nın son açıklamaları ekonomik büyüme hedeflerini yeniden şekillendirdi.',
    category: 'Ekonomi',
    author: 'Ahmet Yılmaz',
    status: 'published',
    isBreaking: false,
    isFeatured: true,
    viewCount: 1245,
    createdAt: new Date()
  },
  {
    id: '2',
    title: 'Son Dakika: Kritik Karar Alındı',
    summary: 'Hükümet tarafından açıklanan yeni düzenlemeler sektörde büyük yankı uyandırdı.',
    category: 'Politika',
    author: 'Ayşe Demir',
    status: 'published',
    isBreaking: true,
    isFeatured: false,
    viewCount: 2567,
    createdAt: new Date()
  }
];

const demoCategories = [
  { id: '1', name: 'Politika', color: '#EF4444', description: 'Siyasi haberler ve gelişmeler' },
  { id: '2', name: 'Ekonomi', color: '#10B981', description: 'Ekonomik haberler ve analizler' },
  { id: '3', name: 'Spor', color: '#F59E0B', description: 'Spor haberleri ve maç sonuçları' },
  { id: '4', name: 'Teknoloji', color: '#3B82F6', description: 'Teknoloji haberleri ve yenilikler' }
];

const demoAuthors = [
  { id: '1', name: 'Ahmet Yılmaz', articlesCount: 23, bio: 'Deneyimli ekonomi muhabiri' },
  { id: '2', name: 'Ayşe Demir', articlesCount: 18, bio: 'Siyasi gelişmeler uzmanı' },
  { id: '3', name: 'Mehmet Kaya', articlesCount: 31, bio: 'Spor editörü' }
];

export default function AdminDemo() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className="bg-primary p-1.5 rounded-lg shadow-lg">
                  <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="40" height="40" rx="8" fill="url(#gradient1)"/>
                    <path d="M12 10h16c1.1 0 2 .9 2 2v16c0 1.1-.9 2-2 2H12c-1.1 0-2-.9-2-2V12c0-1.1.9-2 2-2z" fill="white"/>
                    <path d="M15 18h10M15 22h6" stroke="url(#gradient2)" strokeWidth="2" strokeLinecap="round"/>
                    <circle cx="18" cy="15" r="2" fill="url(#gradient2)"/>
                    <path d="M26 26l-4-4" stroke="url(#gradient2)" strokeWidth="2" strokeLinecap="round"/>
                    <defs>
                      <linearGradient id="gradient1" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FFFFFF"/>
                        <stop offset="1" stopColor="#F8FAFC"/>
                      </linearGradient>
                      <linearGradient id="gradient2" x1="0" y1="0" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#3B82F6"/>
                        <stop offset="1" stopColor="#1E40AF"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Değişim Admin - Demo</h1>
                  <Badge variant="secondary">Demo Mode</Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Demo Kullanıcısı</span>
              <Button variant="outline" size="sm" onClick={() => window.open('/', '_blank')}>
                <Eye className="h-4 w-4 mr-2" />
                Siteyi Görüntüle
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.location.href = '/admin'}>
                <LogOut className="h-4 w-4 mr-2" />
                Gerçek Panele Dön
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-800 text-sm">
            <strong>Demo Mode:</strong> Bu admin paneli demonstrasyon amaçlıdır. Gerçek veriler gösterilmektedir ancak değişiklikler kaydedilmemektedir.
            API routing problemi nedeniyle geçici olarak demo mode aktif edilmiştir.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 w-full max-w-2xl mx-auto">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="news" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Haberler
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center gap-2">
              <Folder className="h-4 w-4" />
              Kategoriler
            </TabsTrigger>
            <TabsTrigger value="authors" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Yazarlar
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Toplam Haber</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{demoStats.newsCount}</div>
                  <p className="text-xs text-muted-foreground">
                    +20 bu ay
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Kategoriler</CardTitle>
                  <Folder className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{demoStats.categoryCount}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Yazarlar</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{demoStats.authorCount}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Bekleyen Yorumlar</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{demoStats.pendingComments}</div>
                </CardContent>
              </Card>
            </div>

            {/* Recent News */}
            <Card>
              <CardHeader>
                <CardTitle>Son Haberler</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {demoStats.recentNews.map((news) => (
                    <div key={news.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex-1">
                        <h4 className="font-medium">{news.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {news.publishedAt.toLocaleDateString('tr-TR')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">{news.viewCount} görüntülenme</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* News Tab */}
          <TabsContent value="news" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Haber Yönetimi</h2>
              <Button onClick={() => alert('Demo modda form açılacak (geliştirme aşamasında)')}>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Haber
              </Button>
            </div>

            <div className="space-y-4">
              {demoNews.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{item.title}</h3>
                          <Badge variant={item.status === 'published' ? 'default' : 'secondary'}>
                            {item.status === 'published' ? 'Yayında' : 'Taslak'}
                          </Badge>
                          {item.isBreaking && <Badge variant="destructive">Son Dakika</Badge>}
                          {item.isFeatured && <Badge variant="outline">Öne Çıkan</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {item.summary}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Kategori: {item.category}</span>
                          <span>Yazar: {item.author}</span>
                          <span>Görüntülenme: {item.viewCount}</span>
                          <span>{item.createdAt.toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => alert('Demo: Haber düzenleme formu açılacak')}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => alert('Demo: Haber silinecek')}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Kategori Yönetimi</h2>
              <Button onClick={() => alert('Demo: Yeni kategori formu açılacak')}>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Kategori
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {demoCategories.map((category) => (
                <Card key={category.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: category.color }}
                        ></div>
                        <h3 className="font-semibold">{category.name}</h3>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => alert('Demo: Kategori düzenleme formu açılacak')}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => alert('Demo: Kategori silinecek')}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{category.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Authors Tab */}
          <TabsContent value="authors" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Yazar Yönetimi</h2>
              <Button onClick={() => alert('Demo: Yeni yazar formu açılacak')}>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Yazar
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {demoAuthors.map((author) => (
                <Card key={author.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                          {author.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold">{author.name}</h3>
                          <p className="text-sm text-muted-foreground">{author.articlesCount} yazı</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => alert('Demo: Yazar düzenleme formu açılacak')}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => alert('Demo: Yazar silinecek')}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{author.bio}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}