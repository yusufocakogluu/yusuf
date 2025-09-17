// 7/24 Otomatik Haber Güncellemesi için Cron Job Sistemi
import cron from 'node-cron';
import { newsAggregator, NEWS_CATEGORIES } from './news-aggregator.js';

class NewsCronManager {
  constructor() {
    this.isRunning = false;
    this.tasks = [];
    this.lastUpdate = {};
    this.updateInterval = 10; // 10 dakikada bir güncelle
  }

  // Cron job'ları başlat
  start() {
    if (this.isRunning) {
      console.log('📰 News cron jobs already running');
      return;
    }

    console.log('🚀 Starting news aggregation cron jobs...');
    
    // Her 10 dakikada bir haberleri güncelle
    const updateTask = cron.schedule(`*/${this.updateInterval} * * * *`, async () => {
      await this.updateAllNews();
    }, {
      scheduled: false,
      timezone: "Europe/Istanbul"
    });

    // Her saat başı cache temizle
    const cacheTask = cron.schedule('0 * * * *', async () => {
      await this.clearCache();
    }, {
      scheduled: false,
      timezone: "Europe/Istanbul"
    });

    // Her gün saat 00:00'da statistikleri logla
    const statsTask = cron.schedule('0 0 * * *', async () => {
      await this.logDailyStats();
    }, {
      scheduled: false,
      timezone: "Europe/Istanbul"
    });

    // Task'ları başlat
    updateTask.start();
    cacheTask.start();
    statsTask.start();

    this.tasks = [updateTask, cacheTask, statsTask];
    this.isRunning = true;

    console.log('✅ News cron jobs started successfully!');
    console.log(`📅 Update interval: ${this.updateInterval} minutes`);
    console.log('🕐 Timezone: Europe/Istanbul');
    
    // İlk güncellemeleri hemen yap
    setTimeout(() => {
      this.updateAllNews();
    }, 2000);
  }

  // Cron job'ları durdur
  stop() {
    if (!this.isRunning) {
      console.log('📰 News cron jobs not running');
      return;
    }

    console.log('⏹️ Stopping news cron jobs...');
    
    this.tasks.forEach(task => {
      if (task) task.destroy();
    });
    
    this.tasks = [];
    this.isRunning = false;
    
    console.log('✅ News cron jobs stopped');
  }

  // Tüm haberleri güncelle
  async updateAllNews() {
    const startTime = Date.now();
    console.log('🔄 Updating all news categories...');
    
    try {
      const results = {};
      
      // Her kategoriyi paralel olarak güncelle
      const updatePromises = Object.values(NEWS_CATEGORIES).map(async (category) => {
        try {
          const result = await newsAggregator.getNewsByCategory(category, { 
            limit: 20, 
            forceRefresh: true 
          });
          
          results[category] = {
            success: true,
            count: result.news?.length || 0,
            lastUpdated: new Date().toISOString()
          };
          
          this.lastUpdate[category] = new Date().toISOString();
          
        } catch (error) {
          console.error(`❌ Error updating ${category}:`, error.message);
          results[category] = {
            success: false,
            error: error.message,
            lastUpdated: this.lastUpdate[category] || null
          };
        }
      });

      await Promise.all(updatePromises);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      const successCount = Object.values(results).filter(r => r.success).length;
      const totalNews = Object.values(results)
        .filter(r => r.success)
        .reduce((sum, r) => sum + r.count, 0);
      
      console.log(`✅ News update completed in ${duration}ms`);
      console.log(`📊 Updated ${successCount}/${Object.keys(results).length} categories`);
      console.log(`📰 Total news: ${totalNews}`);
      
      return results;
      
    } catch (error) {
      console.error('❌ Error in updateAllNews:', error);
      return { error: error.message };
    }
  }

  // Cache temizle
  async clearCache() {
    try {
      console.log('🧹 Clearing news cache...');
      newsAggregator.clearCache();
      console.log('✅ News cache cleared');
    } catch (error) {
      console.error('❌ Error clearing cache:', error);
    }
  }

  // Günlük istatistikleri logla
  async logDailyStats() {
    try {
      console.log('📊 Logging daily news statistics...');
      
      const stats = {
        date: new Date().toISOString().split('T')[0],
        categories: Object.keys(NEWS_CATEGORIES).length,
        lastUpdates: { ...this.lastUpdate },
        isRunning: this.isRunning,
        updateInterval: this.updateInterval
      };
      
      console.log('📈 Daily Stats:', JSON.stringify(stats, null, 2));
      
    } catch (error) {
      console.error('❌ Error logging stats:', error);
    }
  }

  // Manuel güncelleme tetikle
  async triggerUpdate(category = null) {
    if (category && Object.values(NEWS_CATEGORIES).includes(category)) {
      console.log(`🔄 Manual update triggered for ${category}`);
      try {
        const result = await newsAggregator.getNewsByCategory(category, { 
          limit: 20, 
          forceRefresh: true 
        });
        
        this.lastUpdate[category] = new Date().toISOString();
        
        console.log(`✅ ${category} updated: ${result.news?.length || 0} news`);
        return result;
        
      } catch (error) {
        console.error(`❌ Error updating ${category}:`, error);
        throw error;
      }
    } else {
      console.log('🔄 Manual update triggered for all categories');
      return await this.updateAllNews();
    }
  }

  // Status bilgisi al
  getStatus() {
    return {
      isRunning: this.isRunning,
      tasksCount: this.tasks.length,
      updateInterval: this.updateInterval,
      lastUpdates: { ...this.lastUpdate },
      categories: Object.values(NEWS_CATEGORIES),
      nextUpdate: this.isRunning ? `${this.updateInterval} minutes` : 'Not scheduled'
    };
  }

  // Güncelleme aralığını değiştir
  setUpdateInterval(minutes) {
    if (minutes < 1 || minutes > 60) {
      throw new Error('Update interval must be between 1 and 60 minutes');
    }
    
    console.log(`⚙️ Changing update interval from ${this.updateInterval} to ${minutes} minutes`);
    
    const wasRunning = this.isRunning;
    
    if (wasRunning) {
      this.stop();
    }
    
    this.updateInterval = minutes;
    
    if (wasRunning) {
      this.start();
    }
    
    console.log(`✅ Update interval changed to ${minutes} minutes`);
  }
}

// Singleton instance
export const newsCronManager = new NewsCronManager();

// Auto-start in production
if (typeof window === 'undefined' && process.env.NODE_ENV === 'production') {
  // Server-side ve production'da otomatik başlat
  setTimeout(() => {
    newsCronManager.start();
  }, 5000); // 5 saniye bekle
}

// Development'ta manuel başlatma
if (typeof window === 'undefined' && process.env.NODE_ENV === 'development') {
  console.log('🔧 Development mode: Use newsCronManager.start() to begin news updates');
}

export default newsCronManager;