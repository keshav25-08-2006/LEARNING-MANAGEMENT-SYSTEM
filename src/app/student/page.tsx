'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { getDashboardStats, getCourses, getAssignments, getAnnouncements } from '@/lib/api-service';
import { BookOpen, ClipboardList, CalendarCheck, Award } from 'lucide-react';

export default function StudentDashboard() {
  const { data: stats, isError, refetch } = useQuery({ queryKey: ['student-stats'], queryFn: getDashboardStats });
  const { data: coursesData } = useQuery({ queryKey: ['student-courses'], queryFn: () => getCourses({ page: 1, pageSize: 5 }) });
  const { data: assignmentsData } = useQuery({ queryKey: ['student-assignments'], queryFn: () => getAssignments({ page: 1, pageSize: 10 }) });
  const { data: announcements = [] } = useQuery({ queryKey: ['student-announcements'], queryFn: getAnnouncements });

  if (isError) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Track your learning progress." />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  const courses = coursesData?.data || [];
  const assignments = assignmentsData?.data || [];
  const publishedAssignments = assignments.filter((a) => a.status === 'published');

  return (
    <div>
      <PageHeader title="Dashboard" description="Track your learning progress." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Enrolled Courses" value={stats?.enrolledCourses ?? 0} icon={BookOpen} color="violet" index={0} />
        <StatCard title="Pending Assignments" value={stats?.pendingAssignments ?? 0} icon={ClipboardList} color="amber" index={1} />
        <StatCard title="Attendance" value={`${stats?.attendanceRate ?? 0}%`} icon={CalendarCheck} color="emerald" index={2} />
        <StatCard title="Certificates" value={stats?.certificatesCount ?? 0} icon={Award} color="blue" index={3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Course Progress</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {courses.slice(0, 3).map((course) => (
              <div key={course.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Link href={`/student/courses/${course.id}`} className="text-sm font-medium hover:text-violet-600">
                    {course.title}
                  </Link>
                  <span className="text-xs font-medium text-muted-foreground">{course.progress ?? 0}%</span>
                </div>
                <Progress value={course.progress ?? 0} className="h-2" />
              </div>
            ))}
            {courses.length === 0 && <p className="text-sm text-muted-foreground">No courses enrolled yet.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Upcoming Deadlines</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {publishedAssignments.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div>
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.courseName}</p>
                </div>
                <Badge variant="outline" className="border-amber-500/30 text-amber-500 text-xs">{a.dueDate || 'TBD'}</Badge>
              </div>
            ))}
            {publishedAssignments.length === 0 && <p className="text-sm text-muted-foreground">No upcoming deadlines.</p>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Announcements</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {announcements.map((a) => (
            <div key={a.id} className="p-3 rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-medium">{a.title}</p>
                <Badge variant="outline" className={a.priority === 'high' || a.priority === 'urgent' ? 'border-red-500/30 text-red-500' : 'border-blue-500/30 text-blue-500'}>
                  {a.priority}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{a.message}</p>
            </div>
          ))}
          {announcements.length === 0 && <p className="text-sm text-muted-foreground">No announcements.</p>}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" /> Active Course</CardTitle></CardHeader>
          <CardContent>
            <p className="font-medium text-sm">{courses[0]?.title || 'No courses yet'}</p>
            <p className="text-xs text-muted-foreground mt-1">{courses[0]?.category || 'Enroll in a course to get started'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Courses</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {courses.slice(0, 3).map((c) => (
              <Link key={c.id} href={`/student/courses/${c.id}`} className="flex items-center gap-2 text-sm hover:text-violet-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {c.title}
              </Link>
            ))}
            {courses.length === 0 && <p className="text-sm text-muted-foreground">None yet.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Quick Links</CardTitle></CardHeader>
          <CardContent className="flex flex-col space-y-2">
            <Link href="/student/materials" className="text-sm text-violet-600 hover:underline">Study Materials</Link>
            <Link href="/student/roadmap" className="text-sm text-violet-600 hover:underline">Course Roadmap</Link>
            <Link href="/student/quizzes" className="text-sm text-violet-600 hover:underline">Upcoming Quizzes</Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
