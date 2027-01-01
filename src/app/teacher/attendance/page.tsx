'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getCourseEnrollments, getCourses, getAttendanceRecords, markAttendance } from '@/lib/api-service';
import { AttendanceStatus } from '@/types';
import { Check, X, Clock, Save, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

const statusColors: Record<AttendanceStatus, string> = {
  present: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30',
  absent: 'bg-red-500/10 text-red-600 border-red-500/30',
  late: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
  excused: 'bg-blue-500/10 text-blue-600 border-blue-500/30',
};

export default function TeacherAttendancePage() {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [draftsByKey, setDraftsByKey] = useState<Record<string, Record<string, AttendanceStatus>>>({});
  const qc = useQueryClient();

  const { data: coursesData, isError: coursesError, refetch: refetchCourses } = useQuery({
    queryKey: ['attendance-courses'],
    queryFn: () => getCourses({ page: 1, pageSize: 50 }),
  });

  const courses = coursesData?.data || [];
  const activeCourseId = selectedCourseId || courses[0]?.id || '';
  const draftKey = `${activeCourseId}:${selectedDate}`;

  const { data: enrollmentsData, isLoading: loadingStudents } = useQuery({
    queryKey: ['attendance-enrollments', activeCourseId],
    queryFn: () => getCourseEnrollments(activeCourseId),
    enabled: Boolean(activeCourseId),
  });

  const { data: existingRecords = [] } = useQuery({
    queryKey: ['attendance-existing', activeCourseId, selectedDate],
    queryFn: () => getAttendanceRecords({ courseId: activeCourseId, date: selectedDate }),
    enabled: Boolean(activeCourseId && selectedDate),
  });

  const baseAttendance: Record<string, AttendanceStatus> = {};
  for (const r of existingRecords) {
    baseAttendance[r.studentId] = r.status;
  }
  const attendance: Record<string, AttendanceStatus> = {
    ...baseAttendance,
    ...(draftsByKey[draftKey] || {}),
  };

  const setStudentStatus = (studentId: string, status: AttendanceStatus) => {
    setDraftsByKey((prev) => ({
      ...prev,
      [draftKey]: { ...(prev[draftKey] || {}), [studentId]: status },
    }));
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const entries = Object.entries(attendance).map(([studentId, status]) => ({
        studentId,
        status,
      }));
      return markAttendance({
        courseId: activeCourseId,
        date: selectedDate,
        entries,
      });
    },
    onSuccess: () => {
      toast.success('Attendance saved!');
      setDraftsByKey((prev) => {
        const next = { ...prev };
        delete next[draftKey];
        return next;
      });
      qc.invalidateQueries({ queryKey: ['attendance-existing', activeCourseId, selectedDate] });
      qc.invalidateQueries({ queryKey: ['teacher-stats'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to save attendance')),
  });

  const students = (enrollmentsData || []).map((enrollment) => ({
    ...enrollment,
    studentName: enrollment.studentName || 'Student name unavailable',
  }));
  const markedCount = Object.keys(attendance).length;

  if (coursesError) {
    return (
      <div>
        <PageHeader title="Attendance" description="Mark daily attendance for your students" />
        <ErrorState onRetry={() => refetchCourses()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Attendance" description="Mark daily attendance for your enrolled students">
        <Button
          className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
          disabled={!activeCourseId || markedCount === 0 || saveMutation.isPending}
          onClick={() => saveMutation.mutate()}
        >
          {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          Save Attendance ({markedCount})
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-4 mb-6">
        <Input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-[180px]"
        />
        <Select value={activeCourseId} onValueChange={(v) => setSelectedCourseId(v as string)}>
          <SelectTrigger className="w-[280px]"><SelectValue placeholder="Select course">{courses.find((course) => course.id === activeCourseId)?.title}</SelectValue></SelectTrigger>
          <SelectContent>
            {courses.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Students</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {loadingStudents && (
            <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>
          )}
          {students.map((enr, i) => (
            <motion.div
              key={enr.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs bg-blue-500/10 text-blue-600">
                    {(enr.studentName || 'Student').split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{enr.studentName || 'Student name unavailable'}</p>
                  <p className="text-xs text-muted-foreground">{enr.studentEnrollmentNo || enr.studentEmail}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['present', 'absent', 'late', 'excused'] as AttendanceStatus[]).map((status) => (
                  <Button
                    key={status}
                    size="sm"
                    variant="outline"
                    className={attendance[enr.studentId] === status ? statusColors[status] : ''}
                    onClick={() => setStudentStatus(enr.studentId, status)}
                  >
                    {status === 'present' ? (
                      <Check className="h-3 w-3 mr-1" />
                    ) : status === 'absent' ? (
                      <X className="h-3 w-3 mr-1" />
                    ) : status === 'late' ? (
                      <Clock className="h-3 w-3 mr-1" />
                    ) : (
                      <ShieldCheck className="h-3 w-3 mr-1" />
                    )}
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Button>
                ))}
              </div>
            </motion.div>
          ))}
          {!loadingStudents && students.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">No students are enrolled in this course.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
