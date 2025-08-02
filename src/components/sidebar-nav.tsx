
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ShoppingCart, Package, BarChart2, History, Users } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Sales", icon: ShoppingCart, roles: ['admin', 'cashier'] },
  { href: "/inventory", label: "Inventory", icon: Package, roles: ['admin'] },
  { href: "/reports", label: "Reports", icon: BarChart2, roles: ['admin', 'cashier'] },
  { href: "/history", label: "History", icon: History, roles: ['admin', 'cashier'] },
  { href: "/users", label: "Users", icon: Users, roles: ['admin'] },
];

interface SidebarNavProps {
  isMobile?: boolean;
}

export function SidebarNav({ isMobile = false }: SidebarNavProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const accessibleNavItems = navItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  if (!user) {
    return null;
  }
  
  if (isMobile) {
    return (
       <>
        {accessibleNavItems.map((item) => (
            <Link 
              key={item.href}
              href={item.href} 
              className={cn(
                "flex items-center gap-4 px-2.5",
                pathname === item.href ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
        ))}
       </>
    );
  }

  return (
    <>
      {accessibleNavItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "transition-colors hover:text-foreground",
            pathname === item.href ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}
