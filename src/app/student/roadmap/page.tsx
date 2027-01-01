'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ProgressTracker } from '@/components/shared/progress-tracker';
import { TopicTimeline } from '@/components/shared/topic-timeline';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCourses, getCourseById } from '@/lib/api-service';
import { Skeleton } from '@/components/ui/skeleton';

export default function StudentRoadmapPage() {
  const [selectedCourseId, setSelectedCourseId] = useState('');

  const { data: coursesData, isLoading: loadingCourses, isError: coursesError, refetch: refetchCourses } = useQuery({
    queryKey: ['student-roadmap-courses'],
    queryFn: () => getCourses({ page: 1, pageSize: 50 }),
  });

  const courses = coursesData?.data || [];
  const activeCourseId = selectedCourseId || courses[0]?.id || '';

  const { data: course, isLoading: loadingModules, isError: modulesError, refetch: refetchModules } = useQuery({
    queryKey: ['student-roadmap-course', activeCourseId],
    queryFn: () => getCourseById(activeCourseId),
    enabled: Boolean(activeCourseId),
  });

  if (coursesError) {
    return (
      <div>
        <PageHeader title="Course Roadmap" description="Track your learning journey" />
        <ErrorState onRetry={() => refetchCourses()} />
      </div>
    );
  }

  const modules = course?.modules || [];
  const allTopics = modules.flatMap((m) => m.topics);
  const currentTopic = allTopics.find((t) => t.status === 'unlocked' && t.progressStatus !== 'completed');
  const nextTopics = allTopics.filter((t) => t.status === 'locked').slice(0, 3);

  return (
    <div>
      <PageHeader
        title="Course Roadmap"
        description={course ? `${course.title} — Track your learning journey` : 'Track your learning journey'}
      />

      <div className="mb-6 max-w-sm">
        <Label className="mb-2 block text-xs text-muted-foreground">Select Course</Label>
        <Select value={activeCourseId} onValueChange={(v) => setSelectedCourseId(v as string)}>
          <SelectTrigger><SelectValue placeholder="Choose a course...">{courses.find((course) => course.id === activeCourseId)?.title}</SelectValue></SelectTrigger>
          <SelectContent>
            {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loadingCourses || loadingModules ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      ) : modulesError ? (
        <ErrorState onRetry={() => refetchModules()} />
      ) : courses.length === 0 ? (
        <p className="text-sm text-muted-foreground py-12 text-center">No enrolled courses yet.</p>
      ) : (
        <>
          <div className="mb-6">
            <ProgressTracker modules={modules} />
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {currentTopic && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                <Card className="border-indigo-500/30 bg-indigo-500/5">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                      <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Up Next (Unlocked)</span>
                    </div>
                    <h3 className="font-semibold">{currentTopic.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{currentTopic.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
            {nextTopics.length > 0 && (
              <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
                <Card className="border-muted">
                  <CardContent className="p-5">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Upcoming (Locked)</span>
                    <ul className="mt-2 space-y-2">
                      {nextTopics.map((t, i) => (
                        <li key={t.id} className="flex items-center gap-2 text-sm">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-muted-foreground text-xs font-bold">
                            {i + 1}
                          </span>
                          {t.title}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          <h2 className="text-lg font-semibold mb-4">Complete Timeline</h2>
          {modules.length === 0 ? (
            <p className="text-sm text-muted-foreground">No modules added to this course yet.</p>
          ) : (
            <TopicTimeline modules={modules} />
          )}
        </>
      )}
    </div>
  );
}
