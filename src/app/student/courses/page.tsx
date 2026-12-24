'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { getCourses } from '@/lib/api-service';
import { BookOpen, Clock, PlayCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function StudentCoursesPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['student-courses-all'],
    queryFn: () => getCourses({ page: 1, pageSize: 50 }),
  });

  const courses = (data?.data || []).filter((c) => c.status === 'published');

  return (
    <div>
      <PageHeader title="My Courses" description="Continue learning where you left off" />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course, i) => (
            <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden h-full">
                <div className="h-36 bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center relative">
                  <BookOpen className="h-10 w-10 text-violet-500/50 group-hover:scale-110 transition-transform" />
                  <div className="absolute top-3 right-3">
                    <Badge variant="secondary" className="text-xs">{course.category || 'General'}</Badge>
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{course.title}</CardTitle>
                  <p className="text-xs text-muted-foreground">{course.teacherName || 'Instructor'}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {course.duration || 'Self-paced'}
                      </span>
                      <span className="font-medium">{course.progress ?? 0}% complete</span>
                    </div>
                    <Progress value={course.progress ?? 0} className="h-2" />
                    <Link href={`/student/courses/${course.id}`}>
                      <Button size="sm" className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white mt-2">
                        <PlayCircle className="h-3 w-3 mr-2" /> Continue Learning
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {courses.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-12">You are not enrolled in any published courses yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
