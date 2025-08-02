import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarHeader } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/sidebar-nav';
import { POSProvider } from '@/contexts/pos-context';
import { Toaster } from "@/components/ui/toaster"
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <POSProvider>
          <SidebarProvider>
            <div className="flex min-h-screen">
              <Sidebar className="flex flex-col" collapsible="icon">
                <SidebarHeader>
                  <Button variant="ghost" className="h-10 w-full justify-start px-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      className="h-6 w-6 shrink-0 fill-primary"
                      aria-hidden="true"
                    >
                      <path d="M12.83 2.39a1 1 0 0 0-1.66 0L2.1 18.39a1 1 0 0 0 .83 1.61h18.14a1 1 0 0 0 .83-1.61L12.83 2.39zM12 4.61l7.07 12.28H4.93L12 4.61z" />
                      <path d="M11 10h2v6h-2zm0 8h2v2h-2z" />
                    </svg>
                    <span className="ml-2 font-bold group-data-[collapsible=icon]:hidden">
                      RetailFlow
                    </span>
                  </Button>
                </SidebarHeader>
                <SidebarNav />
              </Sidebar>
              <SidebarInset className="flex-1">
                <header className="flex h-14 items-center gap-4 border-b bg-card px-4 md:px-6">
                  <SidebarTrigger className="md:hidden">
                    <PanelLeft />
                  </SidebarTrigger>
                  <div className="w-full flex-1">
                    <h1 className="text-lg font-semibold md:text-xl">RetailFlow POS</h1>
                  </div>
                </header>
                <main className="flex-1 p-4 md:p-6">
                  {children}
                </main>
              </SidebarInset>
            </div>
            <Toaster />
          </SidebarProvider>
        </POSProvider>
      </body>
    </html>
  );
}
