'use client';

import { cn } from '@/lib/utils';
import { TopicStatus } from '@/types';
import { CheckCircle2, Circle, Clock, Lock } from 'lucide-react';

const config: Record<TopicStatus, { label: string; icon: typeof CheckCircle2; className: string }> = {
  completed: { label: 'Completed', icon: CheckCircle2, className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  in_progress: { label: 'In Progress', icon: Clock, className: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  upcoming: { label: 'Upcoming', icon: Circle, className: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20' },
  locked: { label: 'Locked', icon: Lock, className: 'bg-gray-500/10 text-gray-500 border-gray-500/20' },
};

export function StatusBadge({ status, className: extraCls }: { status: TopicStatus; className?: string }) {
  const c = config[status];
  const Icon = c.icon;
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium', c.className, extraCls)}>
      <Icon className="h-3 w-3" />
      {c.label}
    </span>
  );
}
