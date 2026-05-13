'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { getDashboardStats } from '@/lib/mock-api';
import { mockCourses, mockAssignments, mockAnnouncements } from '@/lib/mock-data';
import { BookOpen, ClipboardList, CalendarCheck, Award } from 'lucide-react';

export default function StudentDashboard() {
  const { data: stats } = useQuery({ queryKey: ['student-stats'], queryFn: getDashboardStats });

  return (
    <div>
      <PageHeader title="Dashboard" description="Track your learning progress." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Enrolled Courses" value={3} icon={BookOpen} color="violet" index={0} />
        <StatCard title="Pending Assignments" value={2} icon={ClipboardList} color="amber" index={1} />
        <StatCard title="Attendance" value="92%" icon={CalendarCheck} color="emerald" index={2} />
        <StatCard title="Certificates" value={1} icon={Award} color="blue" index={3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Course Progress</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {mockCourses.slice(0, 3).map((course) => (
              <div key={course.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{course.title}</p>
                  <span className="text-xs font-medium text-muted-foreground">{course.progress}%</span>
                </div>
                <Progress value={course.progress || 0} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Upcoming Deadlines</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {mockAssignments.filter(a => a.status === 'active').map((a) => (
              <div key={a.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div>
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.courseName}</p>
                </div>
                <Badge variant="outline" className="border-amber-500/30 text-amber-500 text-xs">{a.dueDate}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Announcements</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {mockAnnouncements.map((a) => (
            <div key={a.id} className="p-3 rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-medium">{a.title}</p>
                <Badge variant="outline" className={a.priority === 'high' ? 'border-red-500/30 text-red-500' : 'border-blue-500/30 text-blue-500'}>{a.priority}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{a.message}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* New V2 Widgets */}
      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" /> Next Class Topic</CardTitle></CardHeader>
          <CardContent>
            <p className="font-medium text-sm">CSS Flexbox & Grid</p>
            <p className="text-xs text-muted-foreground mt-1">Full-Stack Web Development · Module 1</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Recently Completed</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {['CSS Fundamentals', 'HTML Forms & Inputs', 'Introduction to HTML5'].map((t, i) => (
              <div key={i} className="flex items-center gap-2 text-sm"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{t}</div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Quick Links</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <a href="/student/materials" className="flex items-center gap-2 text-sm text-violet-600 hover:underline">📚 Study Materials</a>
            <a href="/student/roadmap" className="flex items-center gap-2 text-sm text-violet-600 hover:underline">🗺️ Course Roadmap</a>
            <a href="/student/quizzes" className="flex items-center gap-2 text-sm text-violet-600 hover:underline">📝 Upcoming Quizzes</a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
