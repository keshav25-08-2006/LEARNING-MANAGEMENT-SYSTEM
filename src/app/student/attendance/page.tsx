'use client';

import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Check, X, Clock } from 'lucide-react';

const attendanceData = Array.from({ length: 30 }, (_, i) => ({
  date: `2025-05-${String(i + 1).padStart(2, '0')}`,
  status: i % 7 === 6 ? 'absent' : i % 5 === 0 ? 'late' : 'present' as 'present' | 'absent' | 'late',
}));

const summary = {
  total: 30,
  present: attendanceData.filter(a => a.status === 'present').length,
  absent: attendanceData.filter(a => a.status === 'absent').length,
  late: attendanceData.filter(a => a.status === 'late').length,
};

export default function StudentAttendancePage() {
  const percentage = Math.round(((summary.present + summary.late) / summary.total) * 100);

  return (
    <div>
      <PageHeader title="Attendance" description="View your attendance record" />

      <div className="grid sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Classes', value: summary.total, color: 'text-foreground' },
          { label: 'Present', value: summary.present, color: 'text-emerald-500' },
          { label: 'Absent', value: summary.absent, color: 'text-red-500' },
          { label: 'Late', value: summary.late, color: 'text-amber-500' },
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

      <Card>
        <CardHeader><CardTitle className="text-base">Attendance Calendar</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
            ))}
            {attendanceData.map((day, i) => (
              <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.02 }}
                className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium
                  ${day.status === 'present' ? 'bg-emerald-500/10 text-emerald-600' : day.status === 'absent' ? 'bg-red-500/10 text-red-600' : 'bg-amber-500/10 text-amber-600'}`}
              >
                {day.status === 'present' ? <Check className="h-3 w-3" /> : day.status === 'absent' ? <X className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
              </motion.div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-4 text-xs">
            <span className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-emerald-500/20" /> Present</span>
            <span className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-red-500/20" /> Absent</span>
            <span className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-amber-500/20" /> Late</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
