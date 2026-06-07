'use client';

import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import { AudioProvider } from '@/context/AudioContext';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AudioPlayer from '@/components/AudioPlayer';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <AuthProvider>
          <AudioProvider>
            <CartProvider>
              <div className="min-h-screen flex flex-col bg-dark-500">
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
                <AudioPlayer />
              </div>
              <Toaster
                position="bottom-right"
                toastOptions={{
                  style: {
                    background: '#1a1a2e',
                    color: '#f8fafc',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '12px',
                  },
                  success: { iconTheme: { primary: '#10b981', secondary: '#1a1a2e' } },
                  error: { iconTheme: { primary: '#ef4444', secondary: '#1a1a2e' } },
                }}
              />
            </CartProvider>
          </AudioProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
