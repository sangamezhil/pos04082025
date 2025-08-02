
"use client";

import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, User as UserIcon, Building, ChevronDown, Menu } from 'lucide-react';
import LoginPage from './login/page';
import ProtectedRoute from './protected-route';
import Link from 'next/link';
import { usePOS } from '@/contexts/pos-context';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { SidebarNav } from '@/components/sidebar-nav';
import { cn } from '@/lib/utils';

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
  
  const getInitials = (string: string) => {
    return string.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full flex-col">
        <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 z-50">
          <Link href="/" className="flex items-center gap-2 font-semibold">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-6 w-6 shrink-0 fill-primary"
                aria-hidden="true"
              >
                <path d="M12.83 2.39a1 1 0 0 0-1.66 0L2.1 18.39a1 1 0 0 0 .83 1.61h18.14a1 1 0 0 0 .83-1.61L12.83 2.39zM12 4.61l7.07 12.28H4.93L12 4.61z" />
                <path d="M11 10h2v6h-2zm0 8h2v2h-2z" />
              </svg>
              <span className="">{posState.companyProfile.name}</span>
          </Link>
          <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
            <SidebarNav />
          </nav>
          <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
            <div className="ml-auto flex-1 sm:flex-initial">
              {/* Optional search bar can go here */}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                      <AvatarImage src={`https://avatar.vercel.sh/${user?.username}.png`} alt={user?.name} />
                      <AvatarFallback>{user ? getInitials(user.name) : <UserIcon />}</AvatarFallback>
                  </Avatar>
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
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 md:hidden"
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <nav className="grid gap-6 text-lg font-medium">
                   <SidebarNav isMobile={true} />
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 overflow-hidden">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
