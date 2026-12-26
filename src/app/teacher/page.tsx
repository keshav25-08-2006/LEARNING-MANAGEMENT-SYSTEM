'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDashboardStats, getAnnouncements, getAssignments, getCourses, logoutApi } from '@/lib/api-service';
import { useAuthStore } from '@/store/auth-store';
import { GraduationCap, BookOpen, FileText, CalendarCheck, LogOut } from 'lucide-react';

export default function TeacherDashboard() {
  const router = useRouter();
  const qc = useQueryClient();
  const { refreshToken, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await logoutApi(refreshToken);
      }
    } catch {
      // Proceed with local logout even if token already expired
    } finally {
      logout();
      qc.clear();
      router.push('/login');
    }
  };

  const { data: stats, isError, refetch } = useQuery({ queryKey: ['teacher-stats'], queryFn: getDashboardStats });
  const { data: announcements = [] } = useQuery({ queryKey: ['announcements'], queryFn: getAnnouncements });
  const { data: assignmentsData } = useQuery({
    queryKey: ['teacher-assignments'],
    queryFn: () => getAssignments({ page: 1, pageSize: 10, search: '' }),
  });
  const { data: coursesData } = useQuery({
    queryKey: ['teacher-courses-summary'],
    queryFn: () => getCourses({ page: 1, pageSize: 5 }),
  });

  if (isError) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Welcome back! Here's your teaching overview.">
        <Button variant="outline" className="gap-2 text-red-500 hover:text-red-600" onClick={handleLogout}>
          <LogOut className="h-4 w-4" /> Logout
        </Button>
      </PageHeader>
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  const assignments = assignmentsData?.data || [];
  const publishedAssignments = assignments.filter((a) => a.status === 'published');
  const courses = coursesData?.data || [];

  return (
    <div>
      <PageHeader title="Dashboard" description="Welcome back! Here's your teaching overview.">
        <Button variant="outline" className="gap-2 text-red-500 hover:text-red-600" onClick={handleLogout}>
          <LogOut className="h-4 w-4" /> Logout
        </Button>
      </PageHeader>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="My Students" value={stats?.totalStudents ?? 0} icon={GraduationCap} color="blue" index={0} />
        <StatCard title="Assigned Courses" value={stats?.totalCourses ?? 0} icon={BookOpen} color="violet" index={1} />
        <StatCard title="Pending Reviews" value={stats?.pendingSubmissions ?? 0} icon={FileText} color="amber" index={2} />
        <StatCard title="Attendance Rate" value={`${stats?.attendanceRate ?? 0}%`} icon={CalendarCheck} color="emerald" index={3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Assignments</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {assignments.slice(0, 4).map((a) => (
              <div key={a.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.courseName} · {a.submissionsCount} submissions</p>
                </div>
                <Badge variant="outline" className={a.status === 'published' ? 'border-emerald-500/30 text-emerald-500' : 'border-amber-500/30 text-amber-500'}>
                  {a.status}
                </Badge>
              </div>
            ))}
            {assignments.length === 0 && <p className="text-sm text-muted-foreground">No assignments yet.</p>}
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
                <span className="text-xs text-muted-foreground">{a.dueDate || 'No due date'}</span>
              </div>
            ))}
            {publishedAssignments.length === 0 && <p className="text-sm text-muted-foreground">No upcoming deadlines.</p>}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <Card>
          <CardHeader><CardTitle className="text-base">My Courses</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {courses.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-2 w-2 rounded-full bg-violet-500" />
                  <span className="font-medium">{c.title}</span>
                </div>
                <span className="text-xs text-muted-foreground">{c.enrolledCount} students</span>
              </div>
            ))}
            {courses.length === 0 && <p className="text-sm text-muted-foreground">No courses assigned yet.</p>}
            <Link href="/teacher/topics" className="inline-block text-xs text-violet-600 hover:underline pt-2">
              Manage topic progress →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Announcements</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {announcements.slice(0, 4).map((a) => (
              <div key={a.id} className="p-2 rounded-lg hover:bg-muted/50">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{a.title}</p>
                  <Badge variant="outline" className="text-[10px]">{a.priority}</Badge>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{a.message}</p>
              </div>
            ))}
            {announcements.length === 0 && <p className="text-sm text-muted-foreground">No announcements.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
