'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ProgressTracker } from '@/components/shared/progress-tracker';
import { TopicTimeline } from '@/components/shared/topic-timeline';
import { Card, CardContent } from '@/components/ui/card';
import { getCourseModules } from '@/lib/mock-api';
import { Skeleton } from '@/components/ui/skeleton';

export default function StudentRoadmapPage() {
  const { data: modules = [], isLoading } = useQuery({ queryKey: ['student-roadmap', 'c1'], queryFn: () => getCourseModules('c1') });

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Course Roadmap" description="Track your learning journey" />
        <div className="space-y-4">{[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}</div>
      </div>
    );
  }

  const currentTopic = modules.flatMap(m => m.topics).find(t => t.status === 'in_progress');
  const nextTopics = modules.flatMap(m => m.topics).filter(t => t.status === 'upcoming').slice(0, 3);

  return (
    <div>
      <PageHeader title="Course Roadmap" description="Full-Stack Web Development Internship — Track your learning journey" />

      {/* Progress Overview */}
      <div className="mb-6">
        <ProgressTracker modules={modules} />
      </div>

      {/* Current & Next Topics */}
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {currentTopic && (
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
            <Card className="border-amber-500/30 bg-amber-500/5">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                  <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Currently Learning</span>
                </div>
                <h3 className="font-semibold">{currentTopic.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{currentTopic.description}</p>
                {currentTopic.teacherRemarks && <p className="text-xs text-amber-600 mt-2 italic">{currentTopic.teacherRemarks}</p>}
              </CardContent>
            </Card>
          </motion.div>
        )}
        {nextTopics.length > 0 && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
            <Card className="border-indigo-500/30 bg-indigo-500/5">
              <CardContent className="p-5">
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Coming Up Next</span>
                <ul className="mt-2 space-y-2">
                  {nextTopics.map((t, i) => (
                    <li key={t.id} className="flex items-center gap-2 text-sm">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 text-xs font-bold">{i + 1}</span>
                      {t.title}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Full Timeline */}
      <h2 className="text-lg font-semibold mb-4">Complete Timeline</h2>
      <TopicTimeline modules={modules} />
    </div>
  );
}
