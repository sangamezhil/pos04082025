
"use client";

import { useAuth } from '@/contexts/auth-context';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

const rolePermissions: Record<string, string[]> = {
    admin: ['/', '/inventory', '/reports', '/history', '/users', '/profile'],
    cashier: ['/', '/history', '/reports'],
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (loading) return; // Wait until user state is loaded

        if (!user) {
            router.push('/login');
            return;
        }

        const allowedRoutes = rolePermissions[user.role];
        if (!allowedRoutes || !allowedRoutes.includes(pathname)) {
            // Redirect to a default page for their role, e.g., '/'
            // Or show an unauthorized page
            router.push('/');
        }
    }, [user, loading, router, pathname]);

    if (loading || !user) {
        // You can return a loading spinner here
        return null;
    }
    
    // Check for permissions again before rendering children
    const allowedRoutes = rolePermissions[user.role];
    if (!allowedRoutes || !allowedRoutes.includes(pathname)) {
        // This is a fallback in case the useEffect redirect hasn't happened yet
        return null; // Or a loading/unauthorized component
    }

    return <>{children}</>;
};

export default ProtectedRoute;
