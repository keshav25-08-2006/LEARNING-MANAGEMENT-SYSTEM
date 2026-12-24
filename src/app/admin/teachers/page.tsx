'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { ErrorState } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getTeachers } from '@/lib/api-service';
import { Teacher } from '@/types';
import { Edit, Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';

export default function TeachersPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['teachers', page, pageSize, debouncedSearch],
    queryFn: () => getTeachers({ page, pageSize, search: debouncedSearch }),
  });

  const columns: Column<Teacher>[] = useMemo(
    () => [
      {
        key: 'name',
        title: 'Teacher',
        render: (t) => (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs bg-violet-500/10 text-violet-600">
                {t.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">{t.name}</p>
              <p className="text-xs text-muted-foreground">{t.email}</p>
            </div>
          </div>
        ),
      },
      { key: 'department', title: 'Department', render: (t) => t.department || '—' },
      { key: 'specialization', title: 'Specialization', render: (t) => t.specialization || '—' },
      { key: 'coursesCount', title: 'Courses', render: (t) => <span className="font-medium">{t.coursesCount}</span> },
      { key: 'studentsCount', title: 'Students', render: (t) => <span className="font-medium">{t.studentsCount}</span> },
      {
        key: 'isActive',
        title: 'Status',
        render: (t) => (
          <Badge variant="outline" className={t.isActive ? 'border-emerald-500/30 text-emerald-500' : 'border-red-500/30 text-red-500'}>
            {t.isActive ? 'Active' : 'Inactive'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        title: 'Actions',
        render: (t) => (
          <Link
            href={`/admin/teachers/${t.id}/edit`}
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            <Edit className="h-3.5 w-3.5" /> Edit
          </Link>
        ),
      },
    ],
    [],
  );

  return (
    <div>
      <PageHeader title="Teachers" description="Manage all teacher accounts">
        <Link href="/admin/teachers/create">
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white">
            <Plus className="h-4 w-4 mr-2" /> Add Teacher
          </Button>
        </Link>
      </PageHeader>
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
          searchPlaceholder="Search teachers..."
          onSearchChange={setSearch}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  );
}
