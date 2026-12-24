'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getDashboardStats, getDashboardCharts, getAnnouncements } from '@/lib/api-service';
import { Users, GraduationCap, BookOpen, FileText, TrendingUp, BarChart3, ClipboardList, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function AdminDashboard() {
  const { data: stats, isError: statsError, refetch: refetchStats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
  });
  const { data: charts } = useQuery({
    queryKey: ['dashboard-charts'],
    queryFn: getDashboardCharts,
  });
  const { data: announcements } = useQuery({
    queryKey: ['announcements'],
    queryFn: getAnnouncements,
  });

  if (statsError) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Welcome back! Here's an overview of your platform." />
        <ErrorState onRetry={() => refetchStats()} />
      </div>
    );
  }

  const enrollmentChartData = charts?.enrollmentsByMonth || [];
  const courseCompletionData = charts?.courseCompletion || [];

  return (
    <div>
      <PageHeader title="Dashboard" description="Welcome back! Here's an overview of your platform." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Teachers" value={stats?.totalTeachers ?? 0} icon={Users} color="violet" index={0} />
        <StatCard title="Total Students" value={stats?.totalStudents ?? 0} icon={GraduationCap} color="blue" index={1} />
        <StatCard title="Active Courses" value={stats?.totalCourses ?? 0} icon={BookOpen} color="emerald" index={2} />
        <StatCard title="Published Assignments" value={stats?.activeAssignments ?? 0} icon={FileText} color="amber" index={3} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <StatCard title="Active Enrollments" value={stats?.totalEnrollments ?? 0} icon={ClipboardList} color="violet" index={4} />
        <StatCard title="Active Batches" value={stats?.activeBatches ?? 0} icon={Package} color="blue" index={5} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-semibold">Enrollment Trends</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {enrollmentChartData.length === 0 ? (
                <p className="text-sm text-muted-foreground py-16 text-center">No enrollment data yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={enrollmentChartData}>
                    <defs>
                      <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="students" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorStudents)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-semibold">Course Completion</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {courseCompletionData.length === 0 ? (
                <p className="text-sm text-muted-foreground py-16 text-center">No course completion data yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={courseCompletionData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                    <Bar dataKey="completed" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Completed %" />
                    <Bar dataKey="inProgress" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Remaining %" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Recent Announcements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {announcements?.map((a) => (
              <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-sm">{a.title}</p>
                    <Badge
                      variant="outline"
                      className={
                        a.priority === 'high' || a.priority === 'urgent'
                          ? 'border-red-500/30 text-red-500'
                          : a.priority === 'medium'
                          ? 'border-amber-500/30 text-amber-500'
                          : 'border-green-500/30 text-green-500'
                      }
                    >
                      {a.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1">{a.message}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{a.createdAt}</span>
              </div>
            ))}
            {(!announcements || announcements.length === 0) && (
              <p className="text-sm text-muted-foreground">No announcements.</p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
