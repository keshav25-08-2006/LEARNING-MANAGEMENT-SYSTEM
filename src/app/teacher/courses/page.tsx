'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getCourses } from '@/lib/mock-api';
import { Plus, BookOpen, Users, Clock } from 'lucide-react';

export default function TeacherCoursesPage() {
  const { data } = useQuery({ queryKey: ['teacher-courses'], queryFn: () => getCourses({ page: 1, pageSize: 20 }) });

  return (
    <div>
      <PageHeader title="My Courses" description="Courses you are teaching">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"><Plus className="h-4 w-4 mr-2" /> New Course</Button>
      </PageHeader>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.data.map((course, i) => (
          <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
              <div className="h-36 bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center">
                <BookOpen className="h-10 w-10 text-violet-500/50 group-hover:scale-110 transition-transform" />
              </div>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-xs">{course.category}</Badge>
                  <Badge variant="outline" className={course.status === 'published' ? 'border-emerald-500/30 text-emerald-500' : 'border-amber-500/30 text-amber-500'}>{course.status}</Badge>
                </div>
                <CardTitle className="text-base mt-2">{course.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {course.enrolledCount}</span>
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {course.lessonsCount} lessons</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {course.duration}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
