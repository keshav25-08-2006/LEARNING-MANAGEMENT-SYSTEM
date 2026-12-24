'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/store/sidebar-store';
import { useAuthStore } from '@/store/auth-store';
import { ADMIN_NAV, TEACHER_NAV, STUDENT_NAV, ROLE_LABELS, ROLE_COLORS } from '@/constants/navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { ChevronLeft, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';

function getNavItems(role: string | null) {
  switch (role) {
    case 'super_admin': return ADMIN_NAV;
    case 'teacher': return TEACHER_NAV;
    case 'student': return STUDENT_NAV;
    default: return [];
  }
}

function SidebarContent() {
  const pathname = usePathname();
  const { user, role } = useAuthStore();
  const { isCollapsed, toggle } = useSidebarStore();
  const navItems = getNavItems(role);

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className={cn('flex h-16 items-center border-b px-4', isCollapsed ? 'justify-center' : 'justify-between')}>
        {!isCollapsed && (
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              InternLMS
            </span>
          </Link>
        )}
        {isCollapsed && (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn('hidden lg:flex h-7 w-7', isCollapsed && 'rotate-180')}
          onClick={toggle}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* Nav Items */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isRoot = item.href === '/admin' || item.href === '/teacher' || item.href === '/student';
            const isActive = isRoot
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                    isActive
                      ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    isCollapsed && 'justify-center px-2'
                  )}
                >
                  <Icon className={cn('h-4.5 w-4.5 shrink-0', isActive && 'text-violet-600 dark:text-violet-400')} />
                  {!isCollapsed && <span>{item.title}</span>}
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute left-0 h-8 w-[3px] rounded-r-full bg-violet-600"
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      <Separator />

      {/* User Info */}
      <div className={cn('p-4', isCollapsed && 'flex justify-center p-2')}>
        <div className={cn('flex items-center gap-3', isCollapsed && 'flex-col')}>
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-gradient-to-br from-violet-500 to-indigo-500 text-white text-xs">
              {user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0', role && ROLE_COLORS[role])}>
                {role && ROLE_LABELS[role]}
              </Badge>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { isCollapsed } = useSidebarStore();
  const { isMobileOpen, setMobileOpen } = useSidebarStore();

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: isCollapsed ? 72 : 260 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="fixed left-0 top-0 z-30 hidden h-screen border-r bg-background lg:block"
      >
        <SidebarContent />
      </motion.aside>

      {/* Mobile Sidebar */}
      <Sheet open={isMobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[260px] p-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>
    </>
  );
}
