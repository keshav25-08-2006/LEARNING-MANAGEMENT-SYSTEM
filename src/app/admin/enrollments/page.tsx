'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { getEnrollments } from '@/lib/mock-api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';
import { Enrollment } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Edit, Trash } from 'lucide-react';
import { deleteEnrollment } from '@/lib/mock-api';

const statusColors: Record<string, string> = { active: 'border-emerald-500/30 text-emerald-600', completed: 'border-blue-500/30 text-blue-600', dropped: 'border-red-500/30 text-red-600' };

const columns: Column<Enrollment>[] = [
  { key: 'studentName', title: 'Student', render: (r) => <div><p className="font-medium text-sm">{r.studentName}</p><p className="text-xs text-muted-foreground">{r.studentEnrollmentNo}</p></div> },
  { key: 'courseName', title: 'Course' },
  { key: 'batchName', title: 'Batch', render: (r) => <Badge variant="secondary">{r.batchName}</Badge> },
  { key: 'teacherName', title: 'Teacher' },
  { key: 'status', title: 'Status', render: (r) => <Badge variant="outline" className={statusColors[r.status]}>{r.status}</Badge> },
  { key: 'completionRate', title: 'Progress', render: (r) => (
    <div className="flex items-center gap-2"><div className="h-2 w-20 rounded-full bg-muted overflow-hidden"><div className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full" style={{ width: `${r.completionRate}%` }} /></div><span className="text-xs">{r.completionRate}%</span></div>
  )},
  { key: 'enrolledDate', title: 'Enrolled' },
  { key: 'actions', title: 'Actions', render: (r) => (
    <div className="flex items-center gap-2">
      <a href={`/admin/enrollments/${r.id}/edit`} className="inline-flex items-center gap-2 text-sm text-primary"><Edit className="h-4 w-4" /> Edit</a>
      <button className="inline-flex items-center gap-2 text-sm text-destructive" onClick={() => (window as any).__deleteEnrollment?.(r.id)}><Trash className="h-4 w-4" /> Delete</button>
    </div>
  )},
];

export default function EnrollmentsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const { data, isLoading } = useQuery({ queryKey: ['enrollments', page, pageSize, debouncedSearch], queryFn: () => getEnrollments({ page, pageSize, search: debouncedSearch }) });

  const qc = useQueryClient();
  const del = useMutation({ mutationFn: (id: string) => deleteEnrollment(id), onSuccess: () => { toast.success('Enrollment deleted'); qc.invalidateQueries(['enrollments']); } });
  (window as any).__deleteEnrollment = (id: string) => { if (confirm('Delete this enrollment?')) del.mutate(id); };

  return (
    <div>
      <PageHeader title="Enrollments" description="Manage student-course assignments" actions={<Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2"><Plus className="h-4 w-4" /> New Enrollment</Button>} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <DataTable columns={columns} data={data?.data || []} total={data?.total || 0} page={page} pageSize={pageSize} totalPages={data?.totalPages || 1} isLoading={isLoading} searchPlaceholder="Search enrollments..." onSearchChange={setSearch} onPageChange={setPage} onPageSizeChange={setPageSize} />
      </motion.div>
    </div>
  );
}
