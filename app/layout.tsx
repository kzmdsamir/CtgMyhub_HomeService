import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';

import ChatWidget from '@/components/chat/ChatWidget';
import MessageToast from '@/components/notifications/MessageToast';


const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MyCtgHub - Chittagong Service Marketplace',
  description: 'Connect with verified service providers in Chittagong',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow pt-20">
              {children}
            </main>
            <Footer />
            <ChatWidget />
            <MessageToast />
          </div>
        </Providers>
              
      </body>
    </html>
  );
}

