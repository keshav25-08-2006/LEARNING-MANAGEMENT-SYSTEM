'use client';

import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getDashboardStats, getAnnouncements } from '@/lib/mock-api';
import { mockAssignments } from '@/lib/mock-data';
import { GraduationCap, BookOpen, FileText, CalendarCheck } from 'lucide-react';

export default function TeacherDashboard() {
  const { data: stats } = useQuery({ queryKey: ['teacher-stats'], queryFn: getDashboardStats });
  const { data: announcements } = useQuery({ queryKey: ['announcements'], queryFn: getAnnouncements });

  return (
    <div>
      <PageHeader title="Dashboard" description="Welcome back! Here's your teaching overview." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="My Students" value={12} icon={GraduationCap} color="blue" trend={{ value: 3, isPositive: true }} index={0} />
        <StatCard title="Active Courses" value={4} icon={BookOpen} color="violet" index={1} />
        <StatCard title="Pending Reviews" value={7} icon={FileText} color="amber" index={2} />
        <StatCard title="Attendance Today" value="92%" icon={CalendarCheck} color="emerald" index={3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Submissions</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {['Arjun Mehta submitted Portfolio Website', 'Sneha Reddy submitted Data Analysis Report', 'Rahul Verma submitted IoT Sensor Project'].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <p className="text-sm">{item}</p>
                <Badge variant="outline" className="border-amber-500/30 text-amber-500">Pending</Badge>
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
                <span className="text-xs text-muted-foreground">{a.dueDate}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Topic Progress Section */}
      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" /> Today&apos;s Topic</CardTitle></CardHeader>
          <CardContent>
            <p className="font-medium text-sm">CSS Flexbox & Grid</p>
            <p className="text-xs text-muted-foreground mt-1">Module 1 · Getting Started with Web Dev</p>
            <p className="text-xs text-amber-600 mt-2 italic">Currently covering Grid layout patterns.</p>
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
          <CardHeader><CardTitle className="text-base">Pending Topics</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {['JavaScript Basics', 'Functions & Scope', 'DOM Manipulation'].map((t, i) => (
              <div key={i} className="flex items-center gap-2 text-sm"><span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />{t}</div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
