
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Building2,
  CreditCard,
  Landmark,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  ShieldAlert,
  ShieldHalf,
  Users,
  Wrench,
} from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarContent,
  SidebarTrigger,
  SidebarMenuAction,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useAuth } from '@/hooks/use-auth';

const allMenuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Landlord', 'Tenant'] },
  { href: '/properties', label: 'Properties', icon: Building2, roles: ['Admin', 'Landlord'] },
  { href: '/landlords', label: 'Landlords', icon: Users, roles: ['Admin'] },
  { href: '/tenants', label: 'Tenants', icon: Users, roles: ['Admin', 'Landlord'] },
  { href: '/payments', label: 'Payments', icon: CreditCard, roles: ['Admin', 'Landlord', 'Tenant'] },
  { href: '/maintenance', label: 'Maintenance', icon: Wrench, roles: ['Admin', 'Landlord', 'Tenant'] },
  { href: '/complaints', label: 'Complaints', icon: ShieldAlert, roles: ['Admin', 'Landlord', 'Tenant'] },
  { href: '/messaging', label: 'Messaging', icon: MessageSquare, badge: 2, roles: ['Admin', 'Landlord', 'Tenant'] },
  { href: '/notifications', label: 'Notifications', icon: Bell, roles: ['Admin', 'Landlord'] },
  { href: '/admin', label: 'Admin', icon: ShieldHalf, roles: ['Admin'] },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) {
    return null; // Or a loading skeleton
  }
  
  const menuItems = allMenuItems.filter(item => item.roles.includes(user.role));

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Landmark className="size-7 text-primary" />
          <span className="text-lg font-semibold font-headline">RentEase</span>
        </div>
        <SidebarTrigger className="hidden md:flex" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => {
            return (
                <SidebarMenuItem key={item.label}>
                <Link href={item.href}>
                    <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    >
                    <item.icon />
                    <span>{item.label}</span>
                    {item.badge && (
                        <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-xs text-primary-foreground">
                        {item.badge}
                        </span>
                    )}
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
             <Link href="/settings">
              <SidebarMenuButton isActive={pathname === '/settings'} tooltip="Settings">
                <Settings />
                <span>Settings</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Profile" className="justify-start">
              <>
                  <Avatar className="size-7">
                      <AvatarImage src={user.avatarUrl} alt={user.name} />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                      <span className="text-sm font-semibold">{user.name}</span>
                      <span className="text-xs text-muted-foreground">{user.email}</span>
                  </div>
              </>
            </SidebarMenuButton>
              <SidebarMenuAction tooltip="Logout" onClick={logout}>
                <LogOut />
              </SidebarMenuAction>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
