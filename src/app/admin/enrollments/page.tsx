'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import {
  getEnrollments,
  createEnrollment,
  deleteEnrollment,
  getStudents,
  getCourses,
  getBatches,
} from '@/lib/api-service';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';
import { Enrollment } from '@/types';

const statusColors: Record<string, string> = {
  active: 'border-emerald-500/30 text-emerald-600',
  completed: 'border-blue-500/30 text-blue-600',
  dropped: 'border-red-500/30 text-red-600',
  suspended: 'border-amber-500/30 text-amber-600',
};

export default function EnrollmentsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const debouncedSearch = useDebounce(search);
  const qc = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['enrollments', page, pageSize, debouncedSearch],
    queryFn: () => getEnrollments({ page, pageSize, search: debouncedSearch }),
  });

  const { data: studentsData } = useQuery({
    queryKey: ['students-select'],
    queryFn: () => getStudents({ page: 1, pageSize: 100 }),
    enabled: open,
  });
  const { data: coursesData } = useQuery({
    queryKey: ['courses-select'],
    queryFn: () => getCourses({ page: 1, pageSize: 100 }),
    enabled: open,
  });
  const { data: batches = [] } = useQuery({
    queryKey: ['batches-select'],
    queryFn: getBatches,
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createEnrollment({
        studentId: selectedStudentId,
        courseId: selectedCourseId,
        ...(selectedBatchId && selectedBatchId !== 'none' ? { batchId: selectedBatchId } : {}),
      }),
    onSuccess: () => {
      toast.success('Enrollment created');
      qc.invalidateQueries({ queryKey: ['enrollments'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setOpen(false);
      setSelectedStudentId('');
      setSelectedCourseId('');
      setSelectedBatchId('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to create enrollment')),
  });

  const delMutation = useMutation({
    mutationFn: deleteEnrollment,
    onSuccess: () => {
      toast.success('Enrollment deleted');
      qc.invalidateQueries({ queryKey: ['enrollments'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to delete enrollment')),
  });

  const columns: Column<Enrollment>[] = useMemo(
    () => [
      {
        key: 'studentName',
        title: 'Student',
        render: (r) => (
          <div>
            <p className="font-medium text-sm">{r.studentName || '—'}</p>
            <p className="text-xs text-muted-foreground">{r.studentEnrollmentNo || r.studentEmail}</p>
          </div>
        ),
      },
      { key: 'courseName', title: 'Course', render: (r) => r.courseName || '—' },
      { key: 'batchName', title: 'Batch', render: (r) => (r.batchName ? <Badge variant="secondary">{r.batchName}</Badge> : '—') },
      { key: 'teacherName', title: 'Teacher', render: (r) => r.teacherName || '—' },
      {
        key: 'status',
        title: 'Status',
        render: (r) => (
          <Badge variant="outline" className={statusColors[r.status] || ''}>
            {r.status}
          </Badge>
        ),
      },
      {
        key: 'completionRate',
        title: 'Progress',
        render: (r) => (
          <div className="flex items-center gap-2">
            <div className="h-2 w-20 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full"
                style={{ width: `${r.completionRate}%` }}
              />
            </div>
            <span className="text-xs">{r.completionRate}%</span>
          </div>
        ),
      },
      { key: 'enrolledDate', title: 'Enrolled' },
      {
        key: 'actions',
        title: 'Actions',
        render: (r) => (
          <div className="flex items-center gap-2">
            <Link href={`/admin/enrollments/${r.id}/edit`} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
              <Edit className="h-3.5 w-3.5" /> Edit
            </Link>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-sm text-destructive hover:underline"
              onClick={() => {
                if (confirm('Delete this enrollment?')) delMutation.mutate(r.id);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        ),
      },
    ],
    [delMutation],
  );

  const students = (studentsData?.data || []).filter((s) => s.studentProfileId);
  const courses = coursesData?.data || [];

  return (
    <div>
      <PageHeader
        title="Enrollments"
        description="Manage student-course assignments"
        actions={
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> New Enrollment
          </Button>
        }
      />

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <DataTable
            columns={columns}
            data={data?.data || []}
            total={data?.total || 0}
            page={page}
            pageSize={pageSize}
            totalPages={data?.totalPages || 1}
            isLoading={isLoading}
            searchPlaceholder="Search enrollments..."
            onSearchChange={setSearch}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </motion.div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Enrollment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Student</Label>
              <Select value={selectedStudentId} onValueChange={(v) => setSelectedStudentId(v as string)}>
                <SelectTrigger><SelectValue placeholder="Select student">{students.find((student) => student.studentProfileId === selectedStudentId)?.name}</SelectValue></SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.studentProfileId!} value={s.studentProfileId!}>
                      {s.name} ({s.enrollmentNo || s.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Course</Label>
              <Select value={selectedCourseId} onValueChange={(v) => setSelectedCourseId(v as string)}>
                <SelectTrigger><SelectValue placeholder="Select course">{courses.find((course) => course.id === selectedCourseId)?.title}</SelectValue></SelectTrigger>
                <SelectContent>
                  {courses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Batch (optional)</Label>
              <Select value={selectedBatchId} onValueChange={(v) => setSelectedBatchId(v as string)}>
                <SelectTrigger><SelectValue placeholder="No batch" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No batch</SelectItem>
                  {batches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!selectedStudentId || !selectedCourseId || createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Enroll Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
