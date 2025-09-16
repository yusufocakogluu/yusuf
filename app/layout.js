import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Değişim - Modern Haber ve Medya Platformu',
  description: 'Türkiye\'nin önde gelen haber sitesi. Son dakika haberleri, canlı yayın, burç yorumları ve daha fazlası.',
  keywords: 'haber, son dakika, türkiye, dünya, spor, ekonomi, teknoloji, canlı yayın, burç',
  authors: [{ name: 'Değişim Medya' }],
  openGraph: {
    title: 'Değişim - Modern Haber ve Medya Platformu',
    description: 'Türkiye\'nin önde gelen haber sitesi. Son dakika haberleri, canlı yayın, burç yorumları ve daha fazlası.',
    type: 'website',
    locale: 'tr_TR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Değişim - Modern Haber ve Medya Platformu',
    description: 'Türkiye\'nin önde gelen haber sitesi. Son dakika haberleri, canlı yayın, burç yorumları ve daha fazlası.',
  },
  robots: {
    index: true,
    follow: true,
  },
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#3B82F6',
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#3B82F6" />
      </head>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}