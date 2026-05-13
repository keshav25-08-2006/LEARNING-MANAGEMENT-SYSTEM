'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { getStudents } from '@/lib/mock-api';
import { Student } from '@/types';
import { useDebounce } from '@/hooks/use-utils';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Edit, Trash } from 'lucide-react';
import { deleteStudent } from '@/lib/mock-api';

const columns: Column<Student>[] = [
  { key: 'name', title: 'Student', render: (s) => (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8"><AvatarFallback className="text-xs bg-blue-500/10 text-blue-600">{s.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback></Avatar>
      <div><p className="font-medium text-sm">{s.name}</p><p className="text-xs text-muted-foreground">{s.email}</p></div>
    </div>
  )},
  { key: 'enrollmentNo', title: 'Enrollment No' },
  { key: 'batch', title: 'Batch', render: (s) => <Badge variant="secondary">{s.batch}</Badge> },
  { key: 'department', title: 'Department' },
  { key: 'assignedTeacherName', title: 'Teacher' },
  { key: 'completionRate', title: 'Progress', render: (s) => (
    <div className="flex items-center gap-2 min-w-[120px]">
      <Progress value={s.completionRate} className="h-2 flex-1" />
      <span className="text-xs font-medium">{s.completionRate}%</span>
    </div>
  )},
  { key: 'actions', title: 'Actions', render: (s) => (
    <div className="flex items-center gap-2">
      <Link href={`/admin/students/${s.id}/edit`} className="inline-flex items-center gap-2 text-sm text-primary"><Edit className="h-4 w-4" /> Edit</Link>
      <button className="inline-flex items-center gap-2 text-sm text-destructive" onClick={() => (window as any).__deleteStudent?.(s.id)}><Trash className="h-4 w-4" /> Delete</button>
    </div>
  )},
];

export default function AdminStudentsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useQuery({
    queryKey: ['students', page, pageSize, debouncedSearch],
    queryFn: () => getStudents({ page, pageSize, search: debouncedSearch }),
  });

  const qc = useQueryClient();
  const del = useMutation({ mutationFn: (id: string) => deleteStudent(id), onSuccess: () => { toast.success('Student deleted'); qc.invalidateQueries(['students']); } });

  // expose a small global handler used by the inline button render to avoid re-creating closures inside columns
  (window as any).__deleteStudent = (id: string) => {
    if (confirm('Delete this student? This action cannot be undone.')) del.mutate(id);
  };

  return (
    <div>
      <PageHeader title="Students" description="Manage all students across the platform" actions={<Link href="/admin/students/create"><Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2"><Plus className="h-4 w-4" /> Create Student</Button></Link>} />
      <DataTable columns={columns} data={data?.data ?? []} total={data?.total ?? 0} page={page} pageSize={pageSize} totalPages={data?.totalPages ?? 1} isLoading={isLoading} searchPlaceholder="Search students..." onSearchChange={setSearch} onPageChange={setPage} onPageSizeChange={setPageSize} />
    </div>
  );
}
