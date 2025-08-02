import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/contexts/auth-context';
import AppContent from './app-content';
import { POSProvider } from '@/contexts/pos-context';
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: 'RetailFlow POS',
  description: 'A comprehensive Point-of-Sale (POS) application designed for retail transactions.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased h-full">
        <POSProvider>
          <AuthProvider>
            <AppContent>
              {children}
            </AppContent>
            <Toaster />
          </AuthProvider>
        </POSProvider>
      </body>
    </html>
  );
}
