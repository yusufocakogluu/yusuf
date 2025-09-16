import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL, {
      dbName: process.env.DB_NAME || 'degisim_news'
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Schemas (same as in route.js)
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

// Models
const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
const Author = mongoose.models.Author || mongoose.model('Author', AuthorSchema);
const News = mongoose.models.News || mongoose.model('News', NewsSchema);

// Utility function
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

// Initialize database with sample data
const initializeDatabase = async () => {
  try {
    await connectDB();
    
    // Create admin user
    const existingUser = await User.findOne({ username: 'admin' });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const adminUser = new User({
        username: 'admin',
        password: hashedPassword,
        role: 'admin'
      });
      await adminUser.save();
      console.log('Admin user created: admin/admin123');
    }

    // Create sample categories
    const categories = [
      { name: 'Politika', description: 'Siyasi haberler ve gelişmeler', color: '#EF4444' },
      { name: 'Ekonomi', description: 'Ekonomik haberler ve analizler', color: '#10B981' },
      { name: 'Spor', description: 'Spor haberleri ve maç sonuçları', color: '#F59E0B' },
      { name: 'Teknoloji', description: 'Teknoloji haberleri ve yenilikler', color: '#3B82F6' },
      { name: 'Sağlık', description: 'Sağlık haberleri ve bilgileri', color: '#8B5CF6' },
      { name: 'Dünya', description: 'Dünya haberleri ve uluslararası gelişmeler', color: '#06B6D4' }
    ];

    for (const categoryData of categories) {
      const existingCategory = await Category.findOne({ name: categoryData.name });
      if (!existingCategory) {
        const category = new Category({
          ...categoryData,
          slug: generateSlug(categoryData.name)
        });
        await category.save();
        console.log(`Category created: ${categoryData.name}`);
      }
    }

    // Create sample authors
    const authors = [
      {
        name: 'Ahmet Yılmaz',
        bio: 'Deneyimli gazeteci ve yazar. 15 yıldır haber sektöründe aktif.',
        email: 'ahmet@degisim.com'
      },
      {
        name: 'Ayşe Demir',
        bio: 'Ekonomi ve finans uzmanı. Ekonomik gelişmeleri yakından takip ediyor.',
        email: 'ayse@degisim.com'
      },
      {
        name: 'Mehmet Kaya',
        bio: 'Spor muhabiri. Türk futbolu ve uluslararası spor etkinliklerini kapsıyor.',
        email: 'mehmet@degisim.com'
      }
    ];

    const createdAuthors = [];
    for (const authorData of authors) {
      const existingAuthor = await Author.findOne({ name: authorData.name });
      if (!existingAuthor) {
        const author = new Author(authorData);
        await author.save();
        createdAuthors.push(author);
        console.log(`Author created: ${authorData.name}`);
      } else {
        createdAuthors.push(existingAuthor);
      }
    }

    // Create sample news
    const allCategories = await Category.find();
    const allAuthors = await Author.find();

    if (allCategories.length > 0 && allAuthors.length > 0) {
      const sampleNews = [
        {
          title: 'Türkiye Ekonomisinde Yeni Gelişmeler',
          content: `Türkiye ekonomisinde yaşanan son gelişmeler, uzmanlar tarafından yakından takip ediliyor. 
          
          Merkez Bankası'nın açıkladığı son veriler, ekonomik büyümenin beklentiler doğrultusunda gerçekleştiğini gösteriyor. 
          
          Uzmanlar, önümüzdeki dönemde ekonomik istikrarın devam edeceği ve büyüme oranlarının hedeflenen seviyede kalacağı öngörüsünde bulunuyor.
          
          Bu gelişmeler, hem yatırımcılar hem de vatandaşlar açısından olumlu bir tablo çiziyor.`,
          summary: 'Türkiye ekonomisindeki son gelişmeler ve uzman değerlendirmeleri.',
          featuredImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
          categoryId: allCategories.find(c => c.name === 'Ekonomi')?.id || allCategories[0].id,
          authorId: allAuthors[0].id,
          status: 'published',
          isFeatured: true,
          publishedAt: new Date()
        },
        {
          title: 'Son Dakika: Önemli Siyasi Gelişme',
          content: `Ankara'da yaşanan son gelişmeler, siyasi çevrelerde geniş yankı uyandırdı.
          
          Yapılan açıklamalar, önümüzdeki dönemde yaşanabilecek değişikliklere işaret ediyor.
          
          Uzmanlar, bu gelişmelerin hem iç politika hem de dış politika açısından önemli sonuçlar doğurabileceği görüşünde.`,
          summary: 'Ankara\'da yaşanan son siyasi gelişmeler ve etkileri.',
          featuredImage: 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&h=400&fit=crop',
          categoryId: allCategories.find(c => c.name === 'Politika')?.id || allCategories[0].id,
          authorId: allAuthors[1].id,
          status: 'published',
          isBreaking: true,
          publishedAt: new Date()
        },
        {
          title: 'Teknoloji Dünyasında Yenilikler',
          content: `Teknoloji sektöründe yaşanan hızlı değişim, yeni fırsatlar yaratmaya devam ediyor.
          
          Yapay zeka ve makine öğrenmesi alanlarındaki gelişmeler, birçok sektörü etkilemeye başladı.
          
          Uzmanlar, bu teknolojilerin gelecekte daha da yaygınlaşacağını ve hayatımızın her alanına gireceğini öngörüyor.`,
          summary: 'Teknoloji sektöründeki son gelişmeler ve yapay zeka trendleri.',
          featuredImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop',
          categoryId: allCategories.find(c => c.name === 'Teknoloji')?.id || allCategories[0].id,
          authorId: allAuthors[2].id,
          status: 'published',
          isFeatured: true,
          publishedAt: new Date()
        },
        {
          title: 'Sporda Heyecan Verici Maç Sonuçları',
          content: `Bu hafta oynanan önemli maçlar, sporseverler tarafından büyük ilgiyle takip edildi.
          
          Ligde yaşanan rekabet, son haftalarda daha da kızışmaya başladı.
          
          Takımların performansları ve transfer haberleri, spor gündeminin başlıca konuları arasında yer alıyor.`,
          summary: 'Bu haftanın önemli maç sonuçları ve lig durumu.',
          featuredImage: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop',
          categoryId: allCategories.find(c => c.name === 'Spor')?.id || allCategories[0].id,
          authorId: allAuthors[0].id,
          status: 'published',
          publishedAt: new Date()
        }
      ];

      for (const newsData of sampleNews) {
        const existingNews = await News.findOne({ title: newsData.title });
        if (!existingNews) {
          const news = new News({
            ...newsData,
            slug: generateSlug(newsData.title),
            viewCount: Math.floor(Math.random() * 1000) + 100
          });
          await news.save();
          
          // Update author article count
          await Author.findOneAndUpdate(
            { id: newsData.authorId },
            { $inc: { articlesCount: 1 } }
          );
          
          console.log(`News created: ${newsData.title}`);
        }
      }
    }

    console.log('Database initialization completed!');
    console.log('\nLogin credentials:');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('\nYou can access the admin panel at: /admin');
    
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run initialization
initializeDatabase();