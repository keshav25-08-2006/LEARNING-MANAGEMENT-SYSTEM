'use client';

import { CourseModule } from '@/types';
import { motion } from 'framer-motion';
import { TopicCard } from './topic-card';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function TopicTimeline({ modules }: { modules: CourseModule[] }) {
  return (
    <div className="space-y-6">
      {modules.map((mod) => (
        <ModuleSection key={mod.id} module={mod} />
      ))}
    </div>
  );
}

function ModuleSection({ module }: { module: CourseModule }) {
  const [open, setOpen] = useState(true);
  const completed = module.topics.filter(t => t.status === 'completed').length;
  const total = module.topics.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: module.order * 0.05 }}>
      <div className="flex items-center gap-3 mb-3 cursor-pointer select-none" onClick={() => setOpen(!open)}>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 text-violet-600 font-bold text-sm">
          {module.order}
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold">{module.title}</h3>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="h-1.5 flex-1 max-w-[120px] rounded-full bg-muted overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs text-muted-foreground">{completed}/{total} topics</span>
          </div>
        </div>
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </div>
      {open && (
        <div className="ml-5 border-l-2 border-violet-500/10 pl-4 space-y-2">
          {module.topics.map((topic, i) => (
            <TopicCard key={topic.id} topic={topic} index={i} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
