'use client';

import { CourseTopic } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from './status-badge';
import { ChevronDown, ChevronUp, BookOpen, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function TopicCard({ topic, index }: { topic: CourseTopic; index: number }) {
  const [open, setOpen] = useState(false);
  const hasDetails = Boolean(topic.teacherSummary || (topic.notes && topic.notes.length > 0));
  const displayStatus = topic.progressStatus === 'completed' ? 'completed' : topic.status;

  return (
    <Card className={cn('transition-all duration-200', displayStatus === 'locked' && 'opacity-60')}>
      <CardContent className="p-4">
        <div
          className={cn('flex items-center gap-3', hasDetails && 'cursor-pointer')}
          onClick={() => hasDetails && setOpen(!open)}
        >
          <div
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shrink-0',
              displayStatus === 'completed' && 'bg-emerald-500/10 text-emerald-600',
              displayStatus === 'unlocked' && 'bg-indigo-500/10 text-indigo-600',
              displayStatus === 'locked' && 'bg-gray-500/10 text-gray-500',
            )}
          >
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium truncate">{topic.title}</h4>
            <p className="text-xs text-muted-foreground truncate">{topic.description}</p>
          </div>
          <StatusBadge status={displayStatus} />
          {topic.completedDate && (
            <span className="text-xs text-muted-foreground hidden sm:block">{topic.completedDate}</span>
          )}
          {hasDetails &&
            (open ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ))}
        </div>
        {open && hasDetails && (
          <div className="mt-3 ml-11 space-y-2 border-l-2 border-violet-500/20 pl-4">
            {topic.teacherSummary && (
              <div className="flex gap-2 text-xs">
                <BookOpen className="h-3.5 w-3.5 text-violet-500 mt-0.5 shrink-0" />
                <div>
                  <span className="font-medium text-foreground">Summary: </span>
                  <span className="text-muted-foreground">{topic.teacherSummary}</span>
                </div>
              </div>
            )}
            {topic.notes?.map((note) => (
              <div key={note.id} className="flex gap-2 text-xs">
                <MessageSquare className="h-3.5 w-3.5 text-indigo-500 mt-0.5 shrink-0" />
                <div>
                  <span className="font-medium text-foreground">{note.authorName}: </span>
                  <span className="text-muted-foreground">{note.content}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
