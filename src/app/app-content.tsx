
"use client";

import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { useEffect, useState } from 'react';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarHeader, SidebarContent, SidebarFooter } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/sidebar-nav';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, PanelLeft, User as UserIcon, Building, ChevronDown } from 'lucide-react';
import LoginPage from './login/page';
import ProtectedRoute from './protected-route';
import Link from 'next/link';
import { usePOS } from '@/contexts/pos-context';

export default function AppContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { state: posState } = usePOS();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null; // or a loading spinner
  }

  if (!user && pathname !== '/login') {
     return <LoginPage />;
  }

  if (pathname === '/login') {
    return <>{children}</>;
  }
  
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <ProtectedRoute>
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
                  {posState.companyProfile.name}
                </span>
              </Button>
            </SidebarHeader>
            <SidebarNav />
          </Sidebar>
          <SidebarInset className="flex-1 flex flex-col">
            <header className="flex h-14 items-center gap-4 border-b bg-card px-4 md:px-6 flex-shrink-0">
              <SidebarTrigger className="md:hidden">
                <PanelLeft />
              </SidebarTrigger>
              <div className="w-full flex-1">
                {/* Header content can go here if needed */}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={`https://avatar.vercel.sh/${user?.username}.png`} alt={user?.name} />
                       <AvatarFallback>{user ? getInitials(user.name) : <UserIcon />}</AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline-block">{user?.name}</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {user?.role === 'admin' && (
                    <Link href="/profile">
                      <DropdownMenuItem>
                        <Building className="mr-2 h-4 w-4" />
                        <span>Company Profile</span>
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </header>
            <main className="flex-1 p-4 md:p-6 flex flex-col overflow-hidden">
              {children}
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
