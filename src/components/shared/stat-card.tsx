'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: number; isPositive: boolean };
  color?: string;
  index?: number;
}

export function StatCard({ title, value, icon: Icon, trend, color = 'violet', index = 0 }: StatCardProps) {
  const colorMap: Record<string, string> = {
    violet: 'from-violet-500/10 to-violet-600/5 text-violet-600 dark:text-violet-400',
    blue: 'from-blue-500/10 to-blue-600/5 text-blue-600 dark:text-blue-400',
    emerald: 'from-emerald-500/10 to-emerald-600/5 text-emerald-600 dark:text-emerald-400',
    amber: 'from-amber-500/10 to-amber-600/5 text-amber-600 dark:text-amber-400',
    rose: 'from-rose-500/10 to-rose-600/5 text-rose-600 dark:text-rose-400',
  };

  const iconBgMap: Record<string, string> = {
    violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
    >
      <Card className="relative overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow">
        <div className={cn('absolute inset-0 bg-gradient-to-br opacity-50', colorMap[color])} />
        <CardContent className="relative p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <p className="text-3xl font-bold tracking-tight">{value}</p>
              {trend && (
                <div className={cn('flex items-center gap-1 text-xs font-medium', trend.isPositive ? 'text-emerald-600' : 'text-rose-600')}>
                  {trend.isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {trend.value}% from last month
                </div>
              )}
            </div>
            <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', iconBgMap[color])}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
