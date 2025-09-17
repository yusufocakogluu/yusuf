import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { generateDailyHoroscope, generateAllDailyHoroscopes } from '../../../lib/horoscope-ai.js';
import { newsAggregator, NEWS_CATEGORIES, CATEGORY_CONFIG } from '../../../lib/news-aggregator.js';

// MongoDB connection
const connectDB = async () => {
  if (mongoose.connections[0].readyState) {
    return;
  }
  
  try {
    await mongoose.connect(process.env.MONGO_URL, {
      dbName: process.env.DB_NAME || 'degisim_news'
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
};

// Schemas
const UserSchema = new mongoose.Schema({
  id: { type: String, default: uuidv4, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'editor'], default: 'editor' },
  createdAt: { type: Date, default: Date.now }
});

const CategorySchema = new mongoose.Schema({
  id: { type: String, default: uuidv4, unique: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  color: { type: String, default: '#3B82F6' },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const AuthorSchema = new mongoose.Schema({
  id: { type: String, default: uuidv4, unique: true },
  name: { type: String, required: true },
  bio: String,
  avatar: String,
  email: String,
  socialLinks: {
    twitter: String,
    linkedin: String,
    website: String
  },
  articlesCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const NewsSchema = new mongoose.Schema({
  id: { type: String, default: uuidv4, unique: true },
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  content: { type: String, required: true },
  summary: String,
  featuredImage: String,
  categoryId: { type: String, required: true },
  authorId: { type: String, required: true },
  tags: [String],
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  isBreaking: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  publishedAt: Date,
  viewCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const CommentSchema = new mongoose.Schema({
  id: { type: String, default: uuidv4, unique: true },
  newsId: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  parentId: String,
  createdAt: { type: Date, default: Date.now }
});

const HoroscopeSchema = new mongoose.Schema({
  id: { type: String, default: uuidv4, unique: true },
  zodiacSign: {
    type: String,
    required: true,
    enum: ['koc', 'boga', 'ikizler', 'yengec', 'aslan', 'basak', 'terazi', 'akrep', 'yay', 'oglak', 'kova', 'balik']
  },
  date: { type: Date, required: true },
  content: {
    general: String,
    love: String,
    career: String,
    health: String,
    finance: String,
    luckyNumbers: [Number],
    luckyColors: [String]
  },
  createdAt: { type: Date, default: Date.now }
});

const LiveStreamSchema = new mongoose.Schema({
  id: { type: String, default: uuidv4, unique: true },
  title: { type: String, required: true },
  description: String,
  youtubeUrl: String,
  thumbnail: String,
  isActive: { type: Boolean, default: false },
  scheduledAt: Date,
  createdAt: { type: Date, default: Date.now }
});

// Models
const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
const Author = mongoose.models.Author || mongoose.model('Author', AuthorSchema);
const News = mongoose.models.News || mongoose.model('News', NewsSchema);
const Comment = mongoose.models.Comment || mongoose.model('Comment', CommentSchema);
const Horoscope = mongoose.models.Horoscope || mongoose.model('Horoscope', HoroscopeSchema);
const LiveStream = mongoose.models.LiveStream || mongoose.model('LiveStream', LiveStreamSchema);

// Auth middleware
const verifyToken = (request) => {
  const authHeader = request.headers.get('authorization');
  if (!authHeader) return null;
  
  const token = authHeader.split(' ')[1];
  if (!token) return null;
  
  try {
    return jwt.verify(token, 'your-secret-key');
  } catch (error) {
    return null;
  }
};

// Utility functions
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[şŞ]/g, 's')
    .replace(/[ğĞ]/g, 'g')
    .replace(/[çÇ]/g, 'c')
    .replace(/[ıİ]/g, 'i')
    .replace(/[öÖ]/g, 'o')
    .replace(/[üÜ]/g, 'u')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

// CRUD Routes Handler
export async function GET(request) {
  const { pathname, searchParams } = new URL(request.url);
  const path = pathname.replace('/api/', '');
  
  await connectDB();
  
  try {
    // Authentication routes
    if (path === 'auth/me') {
      const user = verifyToken(request);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const userData = await User.findOne({ id: user.id }).select('-password');
      return NextResponse.json(userData);
    }
    
    // Categories
    if (path === 'categories') {
      const categories = await Category.find().sort({ order: 1, name: 1 });
      return NextResponse.json(categories);
    }
    
    if (path.startsWith('categories/')) {
      const id = path.split('/')[1];
      const category = await Category.findOne({ id });
      if (!category) {
        return NextResponse.json({ error: 'Category not found' }, { status: 404 });
      }
      return NextResponse.json(category);
    }
    
    // Authors
    if (path === 'authors') {
      const authors = await Author.find().sort({ name: 1 });
      return NextResponse.json(authors);
    }
    
    if (path.startsWith('authors/')) {
      const id = path.split('/')[1];
      const author = await Author.findOne({ id });
      if (!author) {
        return NextResponse.json({ error: 'Author not found' }, { status: 404 });
      }
      return NextResponse.json(author);
    }
    
    // News
    if (path === 'news') {
      const page = parseInt(searchParams.get('page')) || 1;
      const limit = parseInt(searchParams.get('limit')) || 10;
      const category = searchParams.get('category');
      const status = searchParams.get('status') || 'published';
      const breaking = searchParams.get('breaking');
      const featured = searchParams.get('featured');
      const search = searchParams.get('search');
      
      let query = { status };
      
      if (category) query.categoryId = category;
      if (breaking === 'true') query.isBreaking = true;
      if (featured === 'true') query.isFeatured = true;
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } }
        ];
      }
      
      const skip = (page - 1) * limit;
      const news = await News.find(query)
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit);
        
      const total = await News.countDocuments(query);
      
      // Get related data
      const newsWithDetails = await Promise.all(
        news.map(async (article) => {
          const category = await Category.findOne({ id: article.categoryId });
          const author = await Author.findOne({ id: article.authorId });
          return {
            ...article.toObject(),
            category: category?.name || 'Uncategorized',
            author: author?.name || 'Unknown Author',
            authorAvatar: author?.avatar
          };
        })
      );
      
      return NextResponse.json({
        news: newsWithDetails,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    }
    
    if (path.startsWith('news/')) {
      const id = path.split('/')[1];
      const news = await News.findOne({ $or: [{ id }, { slug: id }] });
      if (!news) {
        return NextResponse.json({ error: 'News not found' }, { status: 404 });
      }
      
      // Get related data
      const category = await Category.findOne({ id: news.categoryId });
      const author = await Author.findOne({ id: news.authorId });
      
      // Increment view count
      await News.findOneAndUpdate({ id: news.id }, { $inc: { viewCount: 1 } });
      
      return NextResponse.json({
        ...news.toObject(),
        category: category?.name || 'Uncategorized',
        author: author?.name || 'Unknown Author',
        authorAvatar: author?.avatar,
        authorBio: author?.bio
      });
    }
    
    // Comments
    if (path === 'comments') {
      const newsId = searchParams.get('newsId');
      const status = searchParams.get('status') || 'approved';
      
      let query = { status };
      if (newsId) query.newsId = newsId;
      
      const comments = await Comment.find(query).sort({ createdAt: -1 });
      return NextResponse.json(comments);
    }
    
    // News Cron Management (Admin only)
    if (path === 'admin/news-cron/status') {
      const user = verifyToken(request);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      try {
        // Import dynamically to avoid server startup issues
        const { newsCronManager } = await import('../../../lib/news-cron.js');
        const status = newsCronManager.getStatus();
        return NextResponse.json(status);
      } catch (error) {
        console.error('Error getting cron status:', error);
        return NextResponse.json({ error: 'Failed to get cron status' }, { status: 500 });
      }
    }
    
    if (path === 'admin/news-cron/start') {
      const user = verifyToken(request);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      try {
        const { newsCronManager } = await import('../../../lib/news-cron.js');
        newsCronManager.start();
        const status = newsCronManager.getStatus();
        return NextResponse.json({ message: 'Cron jobs started', status });
      } catch (error) {
        console.error('Error starting cron:', error);
        return NextResponse.json({ error: 'Failed to start cron jobs' }, { status: 500 });
      }
    }
    
    if (path === 'admin/news-cron/stop') {
      const user = verifyToken(request);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      try {
        const { newsCronManager } = await import('../../../lib/news-cron.js');
        newsCronManager.stop();
        const status = newsCronManager.getStatus();
        return NextResponse.json({ message: 'Cron jobs stopped', status });
      } catch (error) {
        console.error('Error stopping cron:', error);
        return NextResponse.json({ error: 'Failed to stop cron jobs' }, { status: 500 });
      }
    }
    
    if (path === 'admin/news-cron/trigger') {
      const user = verifyToken(request);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const category = searchParams.get('category');
      
      try {
        const { newsCronManager } = await import('../../../lib/news-cron.js');
        const result = await newsCronManager.triggerUpdate(category || null);
        return NextResponse.json({ 
          message: category ? `${category} updated` : 'All categories updated',
          result 
        });
      } catch (error) {
        console.error('Error triggering update:', error);
        return NextResponse.json({ error: 'Failed to trigger update' }, { status: 500 });
      }
    }

    // External News API - Otomatik Haber Çekme
    if (path === 'external-news/categories') {
      try {
        const categories = Object.entries(CATEGORY_CONFIG).map(([key, config]) => ({
          id: key,
          name: config.name,
          color: config.color,
          icon: config.icon,
          slug: key
        }));
        return NextResponse.json(categories);
      } catch (error) {
        console.error('Error fetching news categories:', error);
        return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
      }
    }
    
    if (path.startsWith('external-news/')) {
      const parts = path.split('/');
      const category = parts[1]; // external-news/dunya -> dunya
      
      if (Object.values(NEWS_CATEGORIES).includes(category)) {
        const page = parseInt(searchParams.get('page')) || 1;
        const limit = parseInt(searchParams.get('limit')) || 10;
        
        try {
          const result = await newsAggregator.getNewsByCategory(category, { page, limit });
          return NextResponse.json(result);
        } catch (error) {
          console.error(`Error fetching external news for ${category}:`, error);
          return NextResponse.json({ error: 'Failed to fetch external news' }, { status: 500 });
        }
      }
    }
    
    if (path === 'external-news/all') {
      const limit = parseInt(searchParams.get('limit')) || 5;
      
      try {
        const allNews = await newsAggregator.getAllCategoryNews({ limit });
        return NextResponse.json(allNews);
      } catch (error) {
        console.error('Error fetching all external news:', error);
        return NextResponse.json({ error: 'Failed to fetch all external news' }, { status: 500 });
      }
    }
    
    if (path === 'external-news/refresh') {
      try {
        newsAggregator.clearCache();
        const allNews = await newsAggregator.getAllCategoryNews({ limit: 5 });
        return NextResponse.json({ 
          message: 'News refreshed successfully',
          timestamp: new Date().toISOString(),
          categories: Object.keys(allNews)
        });
      } catch (error) {
        console.error('Error refreshing external news:', error);
        return NextResponse.json({ error: 'Failed to refresh news' }, { status: 500 });
      }
    }

    // Generate AI horoscopes
    if (path === 'horoscopes/generate-all') {
      const user = verifyToken(request);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const date = searchParams.get('date') ? new Date(searchParams.get('date')) : new Date();
      date.setHours(0, 0, 0, 0);
      
      try {
        const zodiacSigns = ['koc', 'boga', 'ikizler', 'yengec', 'aslan', 'basak', 
                             'terazi', 'akrep', 'yay', 'oglak', 'kova', 'balik'];
        
        const generatedHoroscopes = [];
        
        for (const sign of zodiacSigns) {
          // Check if horoscope already exists for this date
          const existingHoroscope = await Horoscope.findOne({
            zodiacSign: sign,
            date: {
              $gte: date,
              $lt: new Date(date.getTime() + 24 * 60 * 60 * 1000)
            }
          });
          
          if (!existingHoroscope) {
            // Generate new horoscope using AI
            const horoscopeContent = await generateDailyHoroscope(sign, date);
            
            const horoscope = new Horoscope({
              zodiacSign: sign,
              date: date,
              content: horoscopeContent
            });
            
            await horoscope.save();
            generatedHoroscopes.push(horoscope);
          }
        }
        
        return NextResponse.json({
          message: `Generated ${generatedHoroscopes.length} new horoscopes`,
          date: date.toISOString(),
          generated: generatedHoroscopes.length
        });
      } catch (error) {
        console.error('Error generating horoscopes:', error);
        return NextResponse.json({ error: 'Failed to generate horoscopes' }, { status: 500 });
      }
    }

    // Horoscopes
    if (path === 'horoscopes') {
      const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      
      const horoscopes = await Horoscope.find({
        date: { $gte: startDate, $lt: endDate }
      }).sort({ zodiacSign: 1 });
      
      return NextResponse.json(horoscopes);
    }
    
    if (path.startsWith('horoscopes/')) {
      const sign = path.split('/')[1];
      const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      
      const horoscope = await Horoscope.findOne({
        zodiacSign: sign,
        date: { $gte: startDate, $lt: endDate }
      });
      
      if (!horoscope) {
        return NextResponse.json({ error: 'Horoscope not found' }, { status: 404 });
      }
      
      return NextResponse.json(horoscope);
    }
    
    // Live Streams
    if (path === 'livestreams') {
      const streams = await LiveStream.find().sort({ createdAt: -1 });
      return NextResponse.json(streams);
    }
    
    // Stats for admin dashboard
    if (path === 'stats') {
      const user = verifyToken(request);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const [newsCount, categoryCount, authorCount, commentCount] = await Promise.all([
        News.countDocuments(),
        Category.countDocuments(),
        Author.countDocuments(),
        Comment.countDocuments()
      ]);
      
      const recentNews = await News.find({ status: 'published' })
        .sort({ publishedAt: -1 })
        .limit(5);
        
      const pendingComments = await Comment.countDocuments({ status: 'pending' });
      
      return NextResponse.json({
        newsCount,
        categoryCount,
        authorCount,
        commentCount,
        pendingComments,
        recentNews
      });
    }
    
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
    
  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api/', '');
  
  await connectDB();
  
  try {
    const body = await request.json();
    
    // Authentication
    if (path === 'auth/login') {
      const { username, password } = body;
      
      const user = await User.findOne({ username });
      if (!user || !await bcrypt.compare(password, user.password)) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
      
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        'your-secret-key',
        { expiresIn: '24h' }
      );
      
      return NextResponse.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      });
    }
    
    // Check auth for protected routes
    const user = verifyToken(request);
    if (!user && !path.startsWith('comments') && path !== 'auth/login') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Categories
    if (path === 'categories') {
      const { name, description, color } = body;
      const slug = generateSlug(name);
      
      const category = new Category({
        name,
        slug,
        description,
        color
      });
      
      await category.save();
      return NextResponse.json(category, { status: 201 });
    }
    
    // Authors
    if (path === 'authors') {
      const author = new Author(body);
      await author.save();
      return NextResponse.json(author, { status: 201 });
    }
    
    // News
    if (path === 'news') {
      const { title, content, summary, featuredImage, categoryId, authorId, tags, isBreaking, isFeatured } = body;
      const slug = generateSlug(title);
      
      const news = new News({
        title,
        slug,
        content,
        summary,
        featuredImage,
        categoryId,
        authorId,
        tags,
        isBreaking,
        isFeatured,
        status: 'published',
        publishedAt: new Date()
      });
      
      await news.save();
      
      // Update author article count
      await Author.findOneAndUpdate(
        { id: authorId },
        { $inc: { articlesCount: 1 } }
      );
      
      return NextResponse.json(news, { status: 201 });
    }
    
    // Comments
    if (path === 'comments') {
      const comment = new Comment(body);
      await comment.save();
      return NextResponse.json(comment, { status: 201 });
    }
    
    // Horoscopes
    if (path === 'horoscopes') {
      const horoscope = new Horoscope(body);
      await horoscope.save();
      return NextResponse.json(horoscope, { status: 201 });
    }
    
    // Live Streams
    if (path === 'livestreams') {
      const stream = new LiveStream(body);
      await stream.save();
      return NextResponse.json(stream, { status: 201 });
    }
    
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
    
  } catch (error) {
    console.error('POST Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api/', '');
  
  await connectDB();
  
  const user = verifyToken(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const body = await request.json();
    const parts = path.split('/');
    const resource = parts[0];
    const id = parts[1];
    
    let updatedItem;
    
    switch (resource) {
      case 'categories':
        updatedItem = await Category.findOneAndUpdate(
          { id },
          { ...body, updatedAt: new Date() },
          { new: true }
        );
        break;
      case 'authors':
        updatedItem = await Author.findOneAndUpdate(
          { id },
          { ...body, updatedAt: new Date() },
          { new: true }
        );
        break;
      case 'news':
        if (body.title) {
          body.slug = generateSlug(body.title);
        }
        updatedItem = await News.findOneAndUpdate(
          { id },
          { ...body, updatedAt: new Date() },
          { new: true }
        );
        break;
      case 'comments':
        updatedItem = await Comment.findOneAndUpdate(
          { id },
          { ...body, updatedAt: new Date() },
          { new: true }
        );
        break;
      case 'horoscopes':
        updatedItem = await Horoscope.findOneAndUpdate(
          { id },
          { ...body, updatedAt: new Date() },
          { new: true }
        );
        break;
      case 'livestreams':
        updatedItem = await LiveStream.findOneAndUpdate(
          { id },
          { ...body, updatedAt: new Date() },
          { new: true }
        );
        break;
      default:
        return NextResponse.json({ error: 'Resource not found' }, { status: 404 });
    }
    
    if (!updatedItem) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }
    
    return NextResponse.json(updatedItem);
    
  } catch (error) {
    console.error('PUT Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api/', '');
  
  await connectDB();
  
  const user = verifyToken(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const parts = path.split('/');
    const resource = parts[0];
    const id = parts[1];
    
    let deletedItem;
    
    switch (resource) {
      case 'categories':
        deletedItem = await Category.findOneAndDelete({ id });
        break;
      case 'authors':
        deletedItem = await Author.findOneAndDelete({ id });
        break;
      case 'news':
        deletedItem = await News.findOneAndDelete({ id });
        if (deletedItem) {
          // Update author article count
          await Author.findOneAndUpdate(
            { id: deletedItem.authorId },
            { $inc: { articlesCount: -1 } }
          );
        }
        break;
      case 'comments':
        deletedItem = await Comment.findOneAndDelete({ id });
        break;
      case 'horoscopes':
        deletedItem = await Horoscope.findOneAndDelete({ id });
        break;
      case 'livestreams':
        deletedItem = await LiveStream.findOneAndDelete({ id });
        break;
      default:
        return NextResponse.json({ error: 'Resource not found' }, { status: 404 });
    }
    
    if (!deletedItem) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Item deleted successfully' });
    
  } catch (error) {
    console.error('DELETE Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}