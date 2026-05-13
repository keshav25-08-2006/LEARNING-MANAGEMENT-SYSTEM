'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getDashboardStats, getAnnouncements } from '@/lib/mock-api';
import { enrollmentChartData, courseCompletionData } from '@/lib/mock-data';
import { Users, GraduationCap, BookOpen, FileText, TrendingUp, BarChart3, ClipboardList, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function AdminDashboard() {
  const { data: stats } = useQuery({ queryKey: ['dashboard-stats'], queryFn: getDashboardStats });
  const { data: announcements } = useQuery({ queryKey: ['announcements'], queryFn: getAnnouncements });

  return (
    <div>
      <PageHeader title="Dashboard" description="Welcome back! Here's an overview of your platform." />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Teachers" value={stats?.totalTeachers ?? 0} icon={Users} color="violet" trend={{ value: 12, isPositive: true }} index={0} />
        <StatCard title="Total Students" value={stats?.totalStudents ?? 0} icon={GraduationCap} color="blue" trend={{ value: 8, isPositive: true }} index={1} />
        <StatCard title="Active Courses" value={stats?.totalCourses ?? 0} icon={BookOpen} color="emerald" trend={{ value: 5, isPositive: true }} index={2} />
        <StatCard title="Assignments" value={stats?.activeAssignments ?? 0} icon={FileText} color="amber" index={3} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <StatCard title="Total Enrollments" value={stats?.totalEnrollments ?? 0} icon={ClipboardList} color="violet" index={4} />
        <StatCard title="Active Batches" value={stats?.activeBatches ?? 0} icon={Package} color="blue" index={5} />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-semibold">Enrollment Trends</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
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
                  <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="students" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorStudents)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-semibold">Course Completion</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={courseCompletionData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  <Bar dataKey="completed" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="inProgress" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Announcements */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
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
                    <Badge variant="outline" className={a.priority === 'high' ? 'border-red-500/30 text-red-500' : a.priority === 'medium' ? 'border-amber-500/30 text-amber-500' : 'border-green-500/30 text-green-500'}>
                      {a.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1">{a.message}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{a.createdAt}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
