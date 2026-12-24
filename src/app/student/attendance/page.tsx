'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/auth-store';
import { getAttendanceRecords, getAttendanceSummary } from '@/lib/api-service';
import { Check, X, Clock, ShieldCheck, Loader2 } from 'lucide-react';

export default function StudentAttendancePage() {
  const { user } = useAuthStore();
  const studentProfileId = user?.studentProfileId || '';

  const { data: records = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['student-attendance', studentProfileId],
    queryFn: () => getAttendanceRecords({ studentId: studentProfileId }),
    enabled: Boolean(studentProfileId),
  });

  const { data: summary = [] } = useQuery({
    queryKey: ['student-attendance-summary', studentProfileId],
    queryFn: () => getAttendanceSummary(studentProfileId),
    enabled: Boolean(studentProfileId),
  });

  const totals = records.reduce(
    (acc, r) => {
      acc.total++;
      acc[r.status]++;
      return acc;
    },
    { total: 0, present: 0, absent: 0, late: 0, excused: 0 },
  );

  const percentage =
    totals.total > 0 ? Math.round(((totals.present + totals.late) / totals.total) * 100) : 0;

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Attendance" description="View your attendance record" />
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <PageHeader title="Attendance" description="View your attendance record" />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Attendance" description="View your attendance record across courses" />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Classes', value: totals.total, color: 'text-foreground' },
          { label: 'Present', value: totals.present, color: 'text-emerald-500' },
          { label: 'Absent', value: totals.absent, color: 'text-red-500' },
          { label: 'Late', value: totals.late, color: 'text-amber-500' },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="pt-4 text-center">
              <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Attendance</span>
            <span className="text-sm font-bold">{percentage}%</span>
          </div>
          <Progress value={percentage} className="h-3" />
        </CardContent>
      </Card>

      {summary.length > 0 && (
        <Card className="mb-6">
          <CardHeader><CardTitle className="text-base">By Course</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {summary.map((s) => (
              <div key={s.course.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.course.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {s.present}/{s.total} present · {s.percentage}%
                  </span>
                </div>
                <Progress value={s.percentage} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Attendance History</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {records.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No attendance records marked yet.</p>
          ) : (
            records.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div>
                  <p className="text-sm font-medium">{r.courseName}</p>
                  <p className="text-xs text-muted-foreground">{r.date}</p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    r.status === 'present'
                      ? 'border-emerald-500/30 text-emerald-600'
                      : r.status === 'absent'
                      ? 'border-red-500/30 text-red-600'
                      : r.status === 'late'
                      ? 'border-amber-500/30 text-amber-600'
                      : 'border-blue-500/30 text-blue-600'
                  }
                >
                  {r.status === 'present' ? (
                    <Check className="h-3 w-3 mr-1" />
                  ) : r.status === 'absent' ? (
                    <X className="h-3 w-3 mr-1" />
                  ) : r.status === 'late' ? (
                    <Clock className="h-3 w-3 mr-1" />
                  ) : (
                    <ShieldCheck className="h-3 w-3 mr-1" />
                  )}
                  {r.status}
                </Badge>
              </motion.div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
