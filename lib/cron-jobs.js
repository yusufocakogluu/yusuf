import cron from 'node-cron';
import mongoose from 'mongoose';
import { generateDailyHoroscope } from './horoscope-ai.js';
import { v4 as uuidv4 } from 'uuid';

// Connect to MongoDB
const connectDB = async () => {
  if (mongoose.connections[0].readyState) {
    return;
  }
  
  try {
    await mongoose.connect(process.env.MONGO_URL, {
      dbName: process.env.DB_NAME || 'degisim_news'
    });
    console.log('MongoDB connected for cron job');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
};

// Horoscope Schema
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

const Horoscope = mongoose.models.Horoscope || mongoose.model('Horoscope', HoroscopeSchema);

// Generate daily horoscopes for all zodiac signs
const generateDailyHoroscopes = async () => {
  try {
    console.log('Starting daily horoscope generation...');
    await connectDB();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const zodiacSigns = ['koc', 'boga', 'ikizler', 'yengec', 'aslan', 'basak', 
                         'terazi', 'akrep', 'yay', 'oglak', 'kova', 'balik'];
    
    let generatedCount = 0;
    
    for (const sign of zodiacSigns) {
      try {
        // Check if horoscope already exists for today
        const existingHoroscope = await Horoscope.findOne({
          zodiacSign: sign,
          date: {
            $gte: today,
            $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
          }
        });
        
        if (!existingHoroscope) {
          console.log(`Generating horoscope for ${sign}...`);
          
          // Generate new horoscope using AI
          const horoscopeContent = await generateDailyHoroscope(sign, today);
          
          const horoscope = new Horoscope({
            zodiacSign: sign,
            date: today,
            content: horoscopeContent
          });
          
          await horoscope.save();
          generatedCount++;
          console.log(`✅ Generated horoscope for ${sign}`);
          
          // Small delay to prevent overwhelming the system
          await new Promise(resolve => setTimeout(resolve, 500));
        } else {
          console.log(`⏭️ Horoscope for ${sign} already exists for today`);
        }
      } catch (error) {
        console.error(`❌ Error generating horoscope for ${sign}:`, error);
      }
    }
    
    console.log(`✅ Daily horoscope generation completed! Generated ${generatedCount} new horoscopes.`);
    
  } catch (error) {
    console.error('❌ Error in daily horoscope generation:', error);
  }
};

// Clean old horoscopes (keep only last 30 days)
const cleanOldHoroscopes = async () => {
  try {
    console.log('Cleaning old horoscopes...');
    await connectDB();
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const deleteResult = await Horoscope.deleteMany({
      date: { $lt: thirtyDaysAgo }
    });
    
    console.log(`✅ Cleaned ${deleteResult.deletedCount} old horoscopes`);
  } catch (error) {
    console.error('❌ Error cleaning old horoscopes:', error);
  }
};

// Initialize cron jobs
export const startCronJobs = () => {
  console.log('🚀 Starting cron jobs for Değişim news platform...');
  
  // Generate daily horoscopes at 5:00 AM every day
  cron.schedule('0 5 * * *', () => {
    console.log('⏰ Running daily horoscope generation (5:00 AM)');
    generateDailyHoroscopes();
  }, {
    scheduled: true,
    timezone: "Europe/Istanbul"
  });
  
  // Clean old horoscopes every Sunday at 2:00 AM
  cron.schedule('0 2 * * 0', () => {
    console.log('⏰ Running horoscope cleanup (Sunday 2:00 AM)');
    cleanOldHoroscopes();
  }, {
    scheduled: true,
    timezone: "Europe/Istanbul"
  });
  
  // Generate horoscopes immediately on startup if none exist for today
  setTimeout(async () => {
    try {
      await connectDB();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todayHoroscopes = await Horoscope.countDocuments({
        date: {
          $gte: today,
          $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
        }
      });
      
      if (todayHoroscopes === 0) {
        console.log('🔮 No horoscopes found for today, generating now...');
        await generateDailyHoroscopes();
      } else {
        console.log(`✅ Found ${todayHoroscopes} horoscopes for today`);
      }
    } catch (error) {
      console.error('❌ Error checking existing horoscopes:', error);
    }
  }, 5000); // Wait 5 seconds after startup
  
  console.log('✅ Cron jobs initialized:');
  console.log('  - Daily horoscope generation: Every day at 5:00 AM (Istanbul time)');
  console.log('  - Horoscope cleanup: Every Sunday at 2:00 AM (Istanbul time)');
};

// Manual generation function (for testing)
export const generateHoroscopesNow = generateDailyHoroscopes;

export default {
  startCronJobs,
  generateHoroscopesNow,
  generateDailyHoroscopes,
  cleanOldHoroscopes
};