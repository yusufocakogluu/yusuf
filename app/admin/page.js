'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { 
  Users, 
  FileText, 
  Folder, 
  MessageSquare, 
  BarChart3, 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  Calendar,
  Star,
  TrendingUp,
  Play,
  LogIn,
  LogOut,
  Save,
  X
} from 'lucide-react';
import apiClient from '../../lib/api-client';

// Turkish zodiac signs for horoscopes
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

export default function AdminPanel() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);

  // Data states
  const [stats, setStats] = useState({});
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [comments, setComments] = useState([]);
  const [horoscopes, setHoroscopes] = useState([]);
  const [liveStreams, setLiveStreams] = useState([]);

  // Form states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editingItem, setEditingItem] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form data
  const [formData, setFormData] = useState({});

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated, activeTab]);

  const checkAuth = () => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      setIsAuthenticated(true);
      // Decode token to get user info (simplified)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser(payload);
      } catch (error) {
        console.error('Invalid token');
        localStorage.removeItem('admin_token');
      }
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);

    try {
      const data = await apiClient.login(loginForm.username, loginForm.password);
      localStorage.setItem('admin_token', data.token);
      setUser(data.user);
      setIsAuthenticated(true);
    } catch (error) {
      alert(error.message);
      console.error('Login error:', error);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setIsAuthenticated(false);
    setUser(null);
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('admin_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch data based on active tab
      if (activeTab === 'dashboard') {
        const statsRes = await makeApiCall('stats', { headers: getAuthHeaders() });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }
      } else if (activeTab === 'news') {
        const newsRes = await makeApiCall('news?status=all', { headers: getAuthHeaders() });
        if (newsRes.ok) {
          const newsData = await newsRes.json();
          setNews(newsData.news || []);
        }
      } else if (activeTab === 'categories') {
        const categoriesRes = await makeApiCall('categories', { headers: getAuthHeaders() });
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          setCategories(categoriesData);
        }
      } else if (activeTab === 'authors') {
        const authorsRes = await makeApiCall('authors', { headers: getAuthHeaders() });
        if (authorsRes.ok) {
          const authorsData = await authorsRes.json();
          setAuthors(authorsData);
        }
      } else if (activeTab === 'comments') {
        const commentsRes = await makeApiCall('comments?status=all', { headers: getAuthHeaders() });
        if (commentsRes.ok) {
          const commentsData = await commentsRes.json();
          setComments(commentsData);
        }
      } else if (activeTab === 'horoscopes') {
        const horoscopesRes = await makeApiCall('horoscopes', { headers: getAuthHeaders() });
        if (horoscopesRes.ok) {
          const horoscopesData = await horoscopesRes.json();
          setHoroscopes(horoscopesData);
        }
      } else if (activeTab === 'livestreams') {
        const streamsRes = await makeApiCall('livestreams', { headers: getAuthHeaders() });
        if (streamsRes.ok) {
          const streamsData = await streamsRes.json();
          setLiveStreams(streamsData);
        }
      }

      // Always fetch categories and authors for forms
      if (activeTab === 'news' || showForm) {
        const [categoriesRes, authorsRes] = await Promise.all([
          makeApiCall('categories', { headers: getAuthHeaders() }),
          makeApiCall('authors', { headers: getAuthHeaders() })
        ]);
        
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          setCategories(categoriesData);
        }
        
        if (authorsRes.ok) {
          const authorsData = await authorsRes.json();
          setAuthors(authorsData);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (resource) => {
    try {
      setLoading(true);
      
      const endpoint = editingItem 
        ? `${resource}/${editingItem.id}`
        : resource;
      
      const method = editingItem ? 'PUT' : 'POST';
      
      const response = await makeApiCall(endpoint, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowForm(false);
        setEditingItem(null);
        setFormData({});
        await fetchAllData();
      } else {
        const error = await response.json();
        alert(error.error || 'İşlem başarısız');
      }
    } catch (error) {
      alert('Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (resource, id) => {
    if (!confirm('Bu öğeyi silmek istediğinize emin misiniz?')) return;

    try {
      const response = await makeApiCall(`${resource}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        await fetchAllData();
      } else {
        const error = await response.json();
        alert(error.error || 'Silme işlemi başarısız');
      }
    } catch (error) {
      alert('Bir hata oluştu');
    }
  };

  const openForm = (resource, item = null) => {
    setEditingItem(item);
    setFormData(item || {});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData({});
  };

  // Login form with demo mode option
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="text-center bg-white">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="bg-red-600 p-3 rounded-xl shadow-lg">
                <svg width="40" height="40" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="48" height="48" rx="12" fill="url(#loginModernGradient1)"/>
                  <path d="M12 14h8c6 0 10 4 10 10s-4 10-10 10h-8V14z" fill="white"/>
                  <path d="M16 18v12h4c3.5 0 6-2.5 6-6s-2.5-6-6-6h-4z" fill="url(#loginModernGradient2)"/>
                  <rect x="32" y="16" width="8" height="2" rx="1" fill="white"/>
                  <rect x="32" y="20" width="6" height="2" rx="1" fill="white"/>
                  <rect x="32" y="24" width="8" height="2" rx="1" fill="white"/>
                  <rect x="32" y="28" width="5" height="2" rx="1" fill="white"/>
                  <circle cx="36" cy="36" r="3" fill="white"/>
                  <circle cx="36" cy="36" r="1.5" fill="url(#loginModernGradient3)"/>
                  <defs>
                    <linearGradient id="loginModernGradient1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#FFFFFF"/>
                      <stop offset="1" stopColor="#F8FAFC"/>
                    </linearGradient>
                    <linearGradient id="loginModernGradient2" x1="16" y1="18" x2="26" y2="30" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#DC2626"/>
                      <stop offset="1" stopColor="#7F1D1D"/>
                    </linearGradient>
                    <linearGradient id="loginModernGradient3" x1="34" y1="34" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#EF4444"/>
                      <stop offset="1" stopColor="#DC2626"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
            <CardTitle className="text-3xl font-black text-red-600">DEĞİŞİM ADMIN</CardTitle>
            <CardDescription className="text-gray-600">Yönetim paneline giriş yapın</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm">
                <strong>Not:</strong> API routing problemi nedeniyle giriş yapılamıyor. 
                Demo mode'u deneyin.
              </p>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="username">Kullanıcı Adı</Label>
                <Input
                  id="username"
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Şifre</Label>
                <Input
                  id="password"
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white" disabled={loginLoading}>
                {loginLoading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
              </Button>
              
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-2">veya</p>
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full border-red-600 text-red-600 hover:bg-red-50"
                  onClick={() => window.location.href = '/admin/demo'}
                >
                  🎭 Demo Mode'a Git
                </Button>
              </div>
            </form>
            
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800 text-xs">
                <strong>Demo bilgileri:</strong><br/>
                Demo mode'da admin panelinin tüm özelliklerini test edebilirsiniz.
                Giriş: admin/admin123 (API çalıştığında)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main admin panel
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Modern Logo */}
              <div className="flex items-center gap-3">
                <div className="bg-red-600 p-2 rounded-xl shadow-lg">
                  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="48" height="48" rx="12" fill="url(#adminModernGradient1)"/>
                    <path d="M12 14h8c6 0 10 4 10 10s-4 10-10 10h-8V14z" fill="white"/>
                    <path d="M16 18v12h4c3.5 0 6-2.5 6-6s-2.5-6-6-6h-4z" fill="url(#adminModernGradient2)"/>
                    <rect x="32" y="16" width="8" height="2" rx="1" fill="white"/>
                    <rect x="32" y="20" width="6" height="2" rx="1" fill="white"/>
                    <rect x="32" y="24" width="8" height="2" rx="1" fill="white"/>
                    <rect x="32" y="28" width="5" height="2" rx="1" fill="white"/>
                    <circle cx="36" cy="36" r="3" fill="white"/>
                    <circle cx="36" cy="36" r="1.5" fill="url(#adminModernGradient3)"/>
                    <defs>
                      <linearGradient id="adminModernGradient1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FFFFFF"/>
                        <stop offset="1" stopColor="#F8FAFC"/>
                      </linearGradient>
                      <linearGradient id="adminModernGradient2" x1="16" y1="18" x2="26" y2="30" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#DC2626"/>
                        <stop offset="1" stopColor="#7F1D1D"/>
                      </linearGradient>
                      <linearGradient id="adminModernGradient3" x1="34" y1="34" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#EF4444"/>
                        <stop offset="1" stopColor="#DC2626"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-black text-red-600">DEĞİŞİM ADMIN</h1>
                  <Badge variant="outline" className="border-red-600 text-red-600">v1.0</Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 font-medium">
                Hoş geldin, {user?.username}
              </span>
              <Button variant="outline" size="sm" onClick={() => window.open('/', '_blank')} className="border-red-600 text-red-600 hover:bg-red-50">
                <Eye className="h-4 w-4 mr-2" />
                Siteyi Görüntüle
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout} className="border-gray-300 hover:border-red-600 hover:text-red-600">
                <LogOut className="h-4 w-4 mr-2" />
                Çıkış
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-7 w-full max-w-4xl mx-auto">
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
            <TabsTrigger value="comments" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Yorumlar
            </TabsTrigger>
            <TabsTrigger value="horoscopes" className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              Burçlar
            </TabsTrigger>
            <TabsTrigger value="livestreams" className="flex items-center gap-2">
              <Play className="h-4 w-4" />
              Canlı Yayın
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
                  <div className="text-2xl font-bold">{stats.newsCount || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Kategoriler</CardTitle>
                  <Folder className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.categoryCount || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Yazarlar</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.authorCount || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Bekleyen Yorumlar</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{stats.pendingComments || 0}</div>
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
                  {stats.recentNews?.map((news) => (
                    <div key={news.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex-1">
                        <h4 className="font-medium">{news.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(news.publishedAt || news.createdAt).toLocaleDateString('tr-TR')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={news.isBreaking ? 'destructive' : news.isFeatured ? 'default' : 'secondary'}>
                          {news.isBreaking ? 'Son Dakika' : news.isFeatured ? 'Öne Çıkan' : 'Normal'}
                        </Badge>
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
              <Button onClick={() => openForm('news')}>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Haber
              </Button>
            </div>

            <div className="space-y-4">
              {news.map((item) => (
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
                          {item.summary || item.content?.substring(0, 150) + '...'}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Kategori: {item.category}</span>
                          <span>Yazar: {item.author}</span>
                          <span>Görüntülenme: {item.viewCount}</span>
                          <span>{new Date(item.createdAt).toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => openForm('news', item)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete('news', item.id)}>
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
              <Button onClick={() => openForm('categories')}>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Kategori
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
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
                        <Button variant="outline" size="sm" onClick={() => openForm('categories', category)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete('categories', category.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{category.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">Slug: {category.slug}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Authors Tab */}
          <TabsContent value="authors" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Yazar Yönetimi</h2>
              <Button onClick={() => openForm('authors')}>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Yazar
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {authors.map((author) => (
                <Card key={author.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                          {author.avatar ? (
                            <img src={author.avatar} alt={author.name} className="w-full h-full rounded-full object-cover" />
                          ) : (
                            author.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold">{author.name}</h3>
                          <p className="text-sm text-muted-foreground">{author.articlesCount} yazı</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => openForm('authors', author)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete('authors', author.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {author.bio && (
                      <p className="text-sm text-muted-foreground">{author.bio}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Comments Tab */}
          <TabsContent value="comments" className="space-y-6">
            <h2 className="text-2xl font-bold">Yorum Yönetimi</h2>

            <div className="space-y-4">
              {comments.map((comment) => (
                <Card key={comment.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold">{comment.name}</h4>
                          <Badge variant={
                            comment.status === 'approved' ? 'default' : 
                            comment.status === 'pending' ? 'warning' : 'destructive'
                          }>
                            {comment.status === 'approved' ? 'Onaylandı' : 
                             comment.status === 'pending' ? 'Bekliyor' : 'Reddedildi'}
                          </Badge>
                        </div>
                        <p className="text-sm mb-2">{comment.content}</p>
                        <div className="text-xs text-muted-foreground">
                          <span>{comment.email} • </span>
                          <span>{new Date(comment.createdAt).toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {comment.status === 'pending' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleSave('comments')}
                          >
                            Onayla
                          </Button>
                        )}
                        <Button variant="outline" size="sm" onClick={() => handleDelete('comments', comment.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Horoscopes Tab */}
          <TabsContent value="horoscopes" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Burç Yönetimi</h2>
              <Button onClick={() => openForm('horoscopes')}>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Burç Yorumu
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ZODIAC_SIGNS.map((sign) => {
                const todayHoroscope = horoscopes.find(h => 
                  h.zodiacSign === sign.value && 
                  new Date(h.date).toDateString() === new Date().toDateString()
                );
                
                return (
                  <Card key={sign.value}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{sign.symbol}</span>
                          <div>
                            <h3 className="font-semibold">{sign.name}</h3>
                            <p className="text-xs text-muted-foreground">
                              {todayHoroscope ? 'Bugün için mevcut' : 'Bugün için yok'}
                            </p>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openForm('horoscopes', { zodiacSign: sign.value, date: new Date().toISOString().split('T')[0] })}
                        >
                          {todayHoroscope ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </Button>
                      </div>
                      {todayHoroscope && (
                        <p className="text-sm text-muted-foreground">
                          {todayHoroscope.content?.general?.substring(0, 100) + '...'}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Live Streams Tab */}
          <TabsContent value="livestreams" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Canlı Yayın Yönetimi</h2>
              <Button onClick={() => openForm('livestreams')}>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Canlı Yayın
              </Button>
            </div>

            <div className="space-y-4">
              {liveStreams.map((stream) => (
                <Card key={stream.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">{stream.title}</h3>
                          <Badge variant={stream.isActive ? 'destructive' : 'secondary'}>
                            {stream.isActive ? 'CANLI' : 'PASIF'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{stream.description}</p>
                        {stream.youtubeUrl && (
                          <p className="text-xs text-muted-foreground">YouTube: {stream.youtubeUrl}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => openForm('livestreams', stream)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete('livestreams', stream.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  {editingItem ? 'Düzenle' : 'Yeni Ekle'}
                </h3>
                <Button variant="ghost" size="sm" onClick={closeForm}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Dynamic form based on active tab */}
              <div className="space-y-4">
                {activeTab === 'news' && (
                  <>
                    <div>
                      <Label htmlFor="title">Başlık</Label>
                      <Input
                        id="title"
                        value={formData.title || ''}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="summary">Özet</Label>
                      <Textarea
                        id="summary"
                        value={formData.summary || ''}
                        onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                        rows={2}
                      />
                    </div>
                    <div>
                      <Label htmlFor="content">İçerik</Label>
                      <Textarea
                        id="content"
                        value={formData.content || ''}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        rows={6}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="featuredImage">Öne Çıkan Görsel URL</Label>
                      <Input
                        id="featuredImage"
                        value={formData.featuredImage || ''}
                        onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="categoryId">Kategori</Label>
                        <Select value={formData.categoryId || ''} onValueChange={(value) => setFormData({ ...formData, categoryId: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Kategori seçin" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="authorId">Yazar</Label>
                        <Select value={formData.authorId || ''} onValueChange={(value) => setFormData({ ...formData, authorId: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Yazar seçin" />
                          </SelectTrigger>
                          <SelectContent>
                            {authors.map((author) => (
                              <SelectItem key={author.id} value={author.id}>
                                {author.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.isBreaking || false}
                          onChange={(e) => setFormData({ ...formData, isBreaking: e.target.checked })}
                        />
                        <span>Son Dakika</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.isFeatured || false}
                          onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                        />
                        <span>Öne Çıkan</span>
                      </label>
                    </div>
                  </>
                )}

                {activeTab === 'categories' && (
                  <>
                    <div>
                      <Label htmlFor="name">Kategori Adı</Label>
                      <Input
                        id="name"
                        value={formData.name || ''}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Açıklama</Label>
                      <Textarea
                        id="description"
                        value={formData.description || ''}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="color">Renk</Label>
                      <Input
                        id="color"
                        type="color"
                        value={formData.color || '#3B82F6'}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {activeTab === 'authors' && (
                  <>
                    <div>
                      <Label htmlFor="name">Yazar Adı</Label>
                      <Input
                        id="name"
                        value={formData.name || ''}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="bio">Biyografi</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio || ''}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="avatar">Avatar URL</Label>
                      <Input
                        id="avatar"
                        value={formData.avatar || ''}
                        onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">E-posta</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email || ''}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {activeTab === 'livestreams' && (
                  <>
                    <div>
                      <Label htmlFor="title">Yayın Başlığı</Label>
                      <Input
                        id="title"
                        value={formData.title || ''}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Açıklama</Label>
                      <Textarea
                        id="description"
                        value={formData.description || ''}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="youtubeUrl">YouTube URL</Label>
                      <Input
                        id="youtubeUrl"
                        value={formData.youtubeUrl || ''}
                        onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                        placeholder="https://www.youtube.com/watch?v=..."
                      />
                    </div>
                    <div>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.isActive || false}
                          onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        />
                        <span>Aktif Yayın</span>
                      </label>
                    </div>
                  </>
                )}

                {activeTab === 'horoscopes' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="zodiacSign">Burç</Label>
                        <Select value={formData.zodiacSign || ''} onValueChange={(value) => setFormData({ ...formData, zodiacSign: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Burç seçin" />
                          </SelectTrigger>
                          <SelectContent>
                            {ZODIAC_SIGNS.map((sign) => (
                              <SelectItem key={sign.value} value={sign.value}>
                                {sign.symbol} {sign.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="date">Tarih</Label>
                        <Input
                          id="date"
                          type="date"
                          value={formData.date || new Date().toISOString().split('T')[0]}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="general">Genel Yorum</Label>
                      <Textarea
                        id="general"
                        value={formData.content?.general || ''}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          content: { ...formData.content, general: e.target.value }
                        })}
                        rows={3}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="love">Aşk</Label>
                        <Textarea
                          id="love"
                          value={formData.content?.love || ''}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            content: { ...formData.content, love: e.target.value }
                          })}
                          rows={2}
                        />
                      </div>
                      <div>
                        <Label htmlFor="career">Kariyer</Label>
                        <Textarea
                          id="career"
                          value={formData.content?.career || ''}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            content: { ...formData.content, career: e.target.value }
                          })}
                          rows={2}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" onClick={closeForm}>
                  İptal
                </Button>
                <Button onClick={() => handleSave(activeTab)} disabled={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Kaydediliyor...' : 'Kaydet'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}