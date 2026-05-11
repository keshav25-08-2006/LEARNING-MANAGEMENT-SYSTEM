'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { getCourses } from '@/lib/mock-api';
import { Plus, Search, BookOpen, Users, Clock } from 'lucide-react';

export default function AdminCoursesPage() {
  const [search, setSearch] = useState('');
  const { data } = useQuery({ queryKey: ['courses', search], queryFn: () => getCourses({ page: 1, pageSize: 20, search }) });

  return (
    <div>
      <PageHeader title="Courses" description="Manage all courses">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"><Plus className="h-4 w-4 mr-2" /> Create Course</Button>
      </PageHeader>

      <div className="relative max-w-md mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.data.map((course, i) => (
          <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
              <div className="h-40 bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center">
                <BookOpen className="h-12 w-12 text-violet-500/50 group-hover:scale-110 transition-transform" />
              </div>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-xs">{course.category}</Badge>
                  <Badge variant="outline" className={course.status === 'published' ? 'border-emerald-500/30 text-emerald-500' : course.status === 'draft' ? 'border-amber-500/30 text-amber-500' : 'border-red-500/30 text-red-500'}>
                    {course.status}
                  </Badge>
                </div>
                <CardTitle className="text-base mt-2 line-clamp-2">{course.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{course.description}</p>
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
