'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getTeachers } from '@/lib/mock-api';
import { Teacher } from '@/types';
import { Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';

const columns: Column<Teacher>[] = [
  { key: 'name', title: 'Teacher', render: (t) => (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8"><AvatarFallback className="text-xs bg-violet-500/10 text-violet-600">{t.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback></Avatar>
      <div><p className="font-medium text-sm">{t.name}</p><p className="text-xs text-muted-foreground">{t.email}</p></div>
    </div>
  )},
  { key: 'department', title: 'Department' },
  { key: 'specialization', title: 'Specialization' },
  { key: 'coursesCount', title: 'Courses', render: (t) => <span className="font-medium">{t.coursesCount}</span> },
  { key: 'studentsCount', title: 'Students', render: (t) => <span className="font-medium">{t.studentsCount}</span> },
  { key: 'isActive', title: 'Status', render: (t) => <Badge variant="outline" className={t.isActive ? 'border-emerald-500/30 text-emerald-500' : 'border-red-500/30 text-red-500'}>{t.isActive ? 'Active' : 'Inactive'}</Badge> },
];

export default function TeachersPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useQuery({
    queryKey: ['teachers', page, pageSize, debouncedSearch],
    queryFn: () => getTeachers({ page, pageSize, search: debouncedSearch }),
  });

  return (
    <div>
      <PageHeader title="Teachers" description="Manage all teacher accounts">
        <Link href="/admin/teachers/create">
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"><Plus className="h-4 w-4 mr-2" /> Add Teacher</Button>
        </Link>
      </PageHeader>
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
    </div>
  );
}
