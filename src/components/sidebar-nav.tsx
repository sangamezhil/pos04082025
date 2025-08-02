
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ShoppingCart, Package, BarChart2, History, Users } from "lucide-react";

import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/auth-context";

const navItems = [
  { href: "/", label: "Sales", icon: ShoppingCart, roles: ['admin', 'cashier'] },
  { href: "/inventory", label: "Inventory", icon: Package, roles: ['admin'] },
  { href: "/reports", label: "Reports", icon: BarChart2, roles: ['admin', 'cashier'] },
  { href: "/history", label: "History", icon: History, roles: ['admin', 'cashier'] },
  { href: "/users", label: "Users", icon: Users, roles: ['admin'] },
];

export function SidebarNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const accessibleNavItems = navItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  if (!user) {
    return null;
  }

  return (
    <SidebarContent>
      <SidebarMenu>
        {accessibleNavItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <Link href={item.href}>
              <SidebarMenuButton
                isActive={pathname === item.href}
                tooltip={item.label}
              >
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarContent>
  );
}
