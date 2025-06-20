
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  ListChecks,
  Copy,
  BookOpen,
  PenSquare,
  BarChart3,
  PlusSquare,
  Milestone,
  Settings,
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/vocabulary', label: 'Vocabulary', icon: ListChecks },
  { href: '/flashcards', label: 'Flashcards', icon: Copy },
  { href: '/reading', label: 'Reading Comprehension', icon: BookOpen },
  { href: '/writing', label: 'Writing Practice', icon: PenSquare },
  { href: '/progress', label: 'Progress Tracking', icon: BarChart3 },
  { href: '/custom-lists', label: 'Custom Lists', icon: PlusSquare },
  { href: '/learning-paths', label: 'Learning Paths', icon: Milestone },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function MainNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu className="px-2">
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))}
            className="w-full justify-start"
            tooltip={item.label}
          >
            <Link href={item.href}>
              <item.icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
