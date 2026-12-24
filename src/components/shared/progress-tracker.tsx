'use client';

import { CourseModule } from '@/types';
import { Card, CardContent } from '@/components/ui/card';

export function ProgressTracker({ modules }: { modules: CourseModule[] }) {
  const allTopics = modules.flatMap((m) => m.topics);
  const total = allTopics.length;
  const completed = allTopics.filter((t) => t.progressStatus === 'completed' || t.status === 'completed').length;
  const unlocked = allTopics.filter((t) => t.status === 'unlocked' && t.progressStatus !== 'completed').length;
  const locked = allTopics.filter((t) => t.status === 'locked' && t.progressStatus !== 'completed').length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-6">
          <div className="relative h-20 w-20 shrink-0">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="35" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/30" />
              <circle
                cx="40"
                cy="40"
                r="35"
                fill="none"
                stroke="url(#grad)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${pct * 2.2} ${220 - pct * 2.2}`}
              />
              <defs>
                <linearGradient id="grad">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold">{pct}%</span>
            </div>
          </div>
          <div className="flex-1 grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{completed}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-indigo-600">{unlocked}</p>
              <p className="text-xs text-muted-foreground">Unlocked</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-500">{locked}</p>
              <p className="text-xs text-muted-foreground">Locked</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
