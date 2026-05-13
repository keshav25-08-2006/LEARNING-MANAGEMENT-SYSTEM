'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ProgressTracker } from '@/components/shared/progress-tracker';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge } from '@/components/shared/status-badge';
import { getCourseModules, updateTopicStatus } from '@/lib/mock-api';
import { CourseTopic, TopicStatus } from '@/types';
import { CheckCircle2, ChevronDown, Clock, BookOpen, ClipboardList, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function TeacherTopicsPage() {
  const qc = useQueryClient();
  const { data: modules = [] } = useQuery({ queryKey: ['modules', 'c1'], queryFn: () => getCourseModules('c1') });
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const [summary, setSummary] = useState('');

  const mutation = useMutation({
    mutationFn: ({ topicId, status, summary }: { topicId: string; status: TopicStatus; summary?: string }) =>
      updateTopicStatus(topicId, status, summary),
    onSuccess: () => { toast.success('Topic updated!'); qc.invalidateQueries({ queryKey: ['modules'] }); setSummary(''); setExpandedTopic(null); },
  });

  const markComplete = (topicId: string) => mutation.mutate({ topicId, status: 'completed', summary: summary || undefined });
  const markInProgress = (topicId: string) => mutation.mutate({ topicId, status: 'in_progress' });

  return (
    <div>
      <PageHeader title="Topic Progress" description="Manage course topic completion — Full-Stack Web Development" />

      {modules.length > 0 && <div className="mb-6"><ProgressTracker modules={modules} /></div>}

      <div className="space-y-6">
        {modules.map((mod) => (
          <motion.div key={mod.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: mod.order * 0.05 }}>
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 text-violet-600 font-bold text-sm">{mod.order}</div>
                  <div className="flex-1">
                    <CardTitle className="text-base">{mod.title}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{mod.topics.filter(t => t.status === 'completed').length}/{mod.topics.length} completed</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {mod.topics.map((topic, i) => (
                  <div key={topic.id} className="border rounded-lg p-3">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => setExpandedTopic(expandedTopic === topic.id ? null : topic.id)}>
                      <span className={cn('flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold shrink-0',
                        topic.status === 'completed' && 'bg-emerald-500/10 text-emerald-600',
                        topic.status === 'in_progress' && 'bg-amber-500/10 text-amber-600',
                        topic.status === 'upcoming' && 'bg-indigo-500/10 text-indigo-600',
                        topic.status === 'locked' && 'bg-gray-500/10 text-gray-500',
                      )}>{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{topic.title}</p>
                        <p className="text-xs text-muted-foreground">{topic.description}</p>
                      </div>
                      <StatusBadge status={topic.status} />
                      {topic.completedDate && <span className="text-xs text-muted-foreground hidden md:block">{topic.completedDate}</span>}
                      <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', expandedTopic === topic.id && 'rotate-180')} />
                    </div>

                    {expandedTopic === topic.id && (
                      <div className="mt-3 pt-3 border-t space-y-3">
                        {topic.teacherSummary && <div className="flex gap-2 text-sm"><BookOpen className="h-4 w-4 text-violet-500 mt-0.5" /><p className="text-muted-foreground"><span className="font-medium text-foreground">Summary:</span> {topic.teacherSummary}</p></div>}
                        {topic.homework && <div className="flex gap-2 text-sm"><ClipboardList className="h-4 w-4 text-amber-500 mt-0.5" /><p className="text-muted-foreground"><span className="font-medium text-foreground">Homework:</span> {topic.homework}</p></div>}

                        {(topic.status === 'in_progress' || topic.status === 'upcoming') && (
                          <div className="space-y-2 pt-2">
                            <Textarea placeholder="Add teaching summary..." value={expandedTopic === topic.id ? summary : ''} onChange={(e) => setSummary(e.target.value)} className="text-sm" rows={2} />
                            <div className="flex gap-2">
                              {topic.status === 'upcoming' && <Button size="sm" variant="outline" className="gap-1" onClick={() => markInProgress(topic.id)}><Clock className="h-3.5 w-3.5" /> Mark In Progress</Button>}
                              <Button size="sm" className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => markComplete(topic.id)}><CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed</Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
