'use client';

import { Sidebar } from './sidebar';
import { Header } from './header';
import { useSidebarStore } from '@/store/sidebar-store';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebarStore();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <motion.div
        animate={{ marginLeft: isCollapsed ? 72 : 260 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className={cn('flex flex-col min-h-screen', 'max-lg:!ml-0')}
      >
        <Header />
        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </motion.div>
    </div>
  );
}
