// AI-powered horoscope generation for Değişim news platform
// This is a simplified version that generates horoscopes using predefined templates
// In production, this would integrate with the Emergent LLM API

const ZODIAC_SIGNS = {
  koc: 'Koç',
  boga: 'Boğa', 
  ikizler: 'İkizler',
  yengec: 'Yengeç',
  aslan: 'Aslan',
  basak: 'Başak',
  terazi: 'Terazi',
  akrep: 'Akrep',
  yay: 'Yay',
  oglak: 'Oğlak',
  kova: 'Kova',
  balik: 'Balık'
};

// Horoscope templates for different categories
const HOROSCOPE_TEMPLATES = {
  general: [
    "Bugün enerjiniz yüksek ve yaratıcılığınız ön planda olacak. Yeni projelere başlamak için ideal bir gün.",
    "Sabırlı olmanız gereken bir dönemdesiniz. Aceleci davranmak yerine dikkatli adımlar atın.",
    "Bugün sosyal çevrenizden gelen güzel haberler sizi mutlu edecek. İletişim kanallarınızı açık tutun.",
    "İç sesinizi dinlemeniz gereken bir gün. Sezgileriniz sizi doğru yöne yönlendirece",
    "Bugün kararlılığınız ve azminizle önemli mesafeler kat edebilirsiniz. Hedeflerinize odaklanın."
  ],
  love: [
    "Aşk hayatınızda olumlu gelişmeler yaşayabilirsiniz. Kalbinizdeki hisleri ifade etmekten çekinmeyin.",
    "İlişkinizde daha anlayışlı olmanız gerekebilir. Empati kurmak sorunları çözecek.",
    "Bugün romantik anlar yaşayabileceğiniz bir gün. Sevdiklerinizle vakit geçirin.",
    "Yalnızsanız, yeni tanışıklıklar umut verici olabilir. Kendinizi ifade etmekten çekinmeyin.",
    "İlişkinizde samimi sohbetler ve güzel paylaşımlar öne çıkacak."
  ],
  career: [
    "Kariyerinizde yeni fırsatlar kapınızı çalabilir. Hazırlıklı olun ve fırsatları değerlendirin.",
    "Bugün iş yerinde yaratıcı çözümler üretebilirsiniz. Fikirlerinizi paylaşmaktan çekinmeyin.",
    "Mali konularda dikkatli olmanız gereken bir dönem. Harcamalarınızı gözden geçirin.",
    "Takım çalışmasında başarılı olacağınız bir gün. İş birliğine önem verin.",
    "Uzun vadeli planlarınızı gözden geçirmek için uygun bir zaman."
  ],
  health: [
    "Sağlığınıza özen gösterin ve düzenli beslenmeye dikkat edin. Enerjinizi koruyun.",
    "Stresli bir dönemden çıkıyorsunuz. Gevşeme tekniklerini uygulayın.",
    "Bugün sporla ilgili aktivitelere zaman ayırmanız kendinizi iyi hissettirecek.",
    "Uyku düzeninize dikkat edin. Dinlenmeniz vücut direncini artıracak.",
    "Zihinsel sağlığınızı da göz ardı etmeyin. Meditasyon faydalı olabilir."
  ],
  finance: [
    "Mali durumunuzda istikrar devam ediyor. Planlı harcamalar yapın.",
    "Bugün yatırım fırsatları değerlendirebilirsiniz, ancak araştırma yapmayı unutmayın.",
    "Harcamalarınızı kontrol altında tutmanız gereken bir dönem.",
    "Mali konularda danışmanlık almanız faydalı olabilir.",
    "Ek gelir kaynakları yaratmak için çaba gösterebilirsiniz."
  ]
};

const LUCKY_NUMBERS = Array.from({length: 90}, (_, i) => i + 1);
const LUCKY_COLORS = [
  'Kırmızı', 'Mavi', 'Yeşil', 'Sarı', 'Mor', 'Turuncu', 'Pembe', 'Beyaz', 
  'Siyah', 'Gri', 'Kahverengi', 'Altın', 'Gümüş', 'Lacivert', 'Bordo'
];

// Function to get random element from array
const getRandomElement = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

// Function to get multiple random elements
const getRandomElements = (array, count) => {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Generate daily horoscope for a specific zodiac sign
export const generateDailyHoroscope = async (zodiacSign, date = new Date()) => {
  try {
    // Create a seed based on zodiac sign and date for consistent daily results
    const dateStr = date.toISOString().split('T')[0];
    const seed = `${zodiacSign}-${dateStr}`;
    
    // Use seed to make random generation consistent for the same day
    Math.seed = seed.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const horoscope = {
      general: getRandomElement(HOROSCOPE_TEMPLATES.general),
      love: getRandomElement(HOROSCOPE_TEMPLATES.love),
      career: getRandomElement(HOROSCOPE_TEMPLATES.career),
      health: getRandomElement(HOROSCOPE_TEMPLATES.health),
      finance: getRandomElement(HOROSCOPE_TEMPLATES.finance),
      luckyNumbers: getRandomElements(LUCKY_NUMBERS, 5).sort((a, b) => a - b),
      luckyColors: getRandomElements(LUCKY_COLORS, 2)
    };

    return horoscope;
  } catch (error) {
    console.error('Error generating horoscope:', error);
    throw new Error('Horoscope generation failed');
  }
};

// Generate horoscopes for all zodiac signs
export const generateAllDailyHoroscopes = async (date = new Date()) => {
  const horoscopes = {};
  
  for (const [sign, name] of Object.entries(ZODIAC_SIGNS)) {
    try {
      horoscopes[sign] = await generateDailyHoroscope(sign, date);
    } catch (error) {
      console.error(`Error generating horoscope for ${name}:`, error);
      horoscopes[sign] = null;
    }
  }
  
  return horoscopes;
};

// Enhanced horoscope generation with personality traits
export const generatePersonalizedHoroscope = async (zodiacSign, date = new Date()) => {
  const baseHoroscope = await generateDailyHoroscope(zodiacSign, date);
  
  // Add personality-based variations based on zodiac sign
  const personalityTraits = {
    koc: { energy: 'high', leadership: 'strong', patience: 'low' },
    boga: { stubbornness: 'high', reliability: 'strong', flexibility: 'low' },
    ikizler: { communication: 'excellent', curiosity: 'high', consistency: 'variable' },
    yengec: { intuition: 'strong', emotion: 'deep', protection: 'high' },
    aslan: { confidence: 'high', creativity: 'strong', pride: 'notable' },
    basak: { precision: 'high', analysis: 'detailed', perfectionism: 'strong' },
    terazi: { balance: 'seeking', diplomacy: 'natural', decision: 'difficult' },
    akrep: { intensity: 'deep', mystery: 'natural', transformation: 'constant' },
    yay: { adventure: 'loving', optimism: 'high', freedom: 'essential' },
    oglak: { ambition: 'strong', discipline: 'high', tradition: 'respecting' },
    kova: { innovation: 'natural', independence: 'high', humanity: 'caring' },
    balik: { imagination: 'vivid', empathy: 'deep', reality: 'flexible' }
  };

  const traits = personalityTraits[zodiacSign] || {};
  
  return {
    ...baseHoroscope,
    personalityInsight: `Bugün ${ZODIAC_SIGNS[zodiacSign]} burcunun doğal özelliklerinden faydalanabilirsiniz.`,
    traits
  };
};

export default {
  generateDailyHoroscope,
  generateAllDailyHoroscopes,
  generatePersonalizedHoroscope,
  ZODIAC_SIGNS
};