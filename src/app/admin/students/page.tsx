'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { getStudents, deleteStudent } from '@/lib/api-service';
import { Student } from '@/types';
import { useDebounce } from '@/hooks/use-utils';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function AdminStudentsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const qc = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['students', page, pageSize, debouncedSearch],
    queryFn: () => getStudents({ page, pageSize, search: debouncedSearch }),
  });

  const delMutation = useMutation({
    mutationFn: (id: string) => deleteStudent(id),
    onSuccess: () => {
      toast.success('Student deactivated');
      qc.invalidateQueries({ queryKey: ['students'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to deactivate student')),
  });

  const columns: Column<Student>[] = useMemo(
    () => [
      {
        key: 'name',
        title: 'Student',
        render: (s) => (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs bg-blue-500/10 text-blue-600">
                {s.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">{s.name}</p>
              <p className="text-xs text-muted-foreground">{s.email}</p>
            </div>
          </div>
        ),
      },
      { key: 'enrollmentNo', title: 'Enrollment No', render: (s) => s.enrollmentNo || '—' },
      { key: 'batch', title: 'Batch', render: (s) => (s.batch ? <Badge variant="secondary">{s.batch}</Badge> : '—') },
      { key: 'department', title: 'Department', render: (s) => s.department || '—' },
      { key: 'coursesEnrolled', title: 'Courses', render: (s) => <span className="font-medium">{s.coursesEnrolled}</span> },
      {
        key: 'completionRate',
        title: 'Progress',
        render: (s) => (
          <div className="flex items-center gap-2 min-w-[120px]">
            <Progress value={s.completionRate} className="h-2 flex-1" />
            <span className="text-xs font-medium">{s.completionRate}%</span>
          </div>
        ),
      },
      {
        key: 'isActive',
        title: 'Status',
        render: (s) => (
          <Badge variant="outline" className={s.isActive ? 'border-emerald-500/30 text-emerald-500' : 'border-red-500/30 text-red-500'}>
            {s.isActive ? 'Active' : 'Inactive'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        title: 'Actions',
        render: (s) => (
          <div className="flex items-center gap-2">
            <Link href={`/admin/students/${s.id}/edit`} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
              <Edit className="h-3.5 w-3.5" /> Edit
            </Link>
            {s.isActive && (
              <button
                type="button"
                className="inline-flex items-center gap-1 text-sm text-destructive hover:underline"
                onClick={() => {
                  if (confirm(`Deactivate ${s.name}?`)) delMutation.mutate(s.id);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Deactivate
              </button>
            )}
          </div>
        ),
      },
    ],
    [delMutation],
  );

  return (
    <div>
      <PageHeader
        title="Students"
        description="Manage all students across the platform"
        actions={
          <Link href="/admin/students/create">
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2">
              <Plus className="h-4 w-4" /> Create Student
            </Button>
          </Link>
        }
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          total={data?.total ?? 0}
          page={page}
          pageSize={pageSize}
          totalPages={data?.totalPages ?? 1}
          isLoading={isLoading}
          searchPlaceholder="Search students..."
          onSearchChange={setSearch}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  );
}
