'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { getStudents } from '@/lib/mock-api';
import { Student } from '@/types';
import { Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';

const columns: Column<Student>[] = [
  { key: 'name', title: 'Student', render: (s) => (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8"><AvatarFallback className="text-xs bg-blue-500/10 text-blue-600">{s.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback></Avatar>
      <div><p className="font-medium text-sm">{s.name}</p><p className="text-xs text-muted-foreground">{s.enrollmentNo}</p></div>
    </div>
  )},
  { key: 'batch', title: 'Batch', render: (s) => <Badge variant="secondary">{s.batch}</Badge> },
  { key: 'coursesEnrolled', title: 'Courses', render: (s) => <span className="font-medium">{s.coursesEnrolled}</span> },
  { key: 'completionRate', title: 'Progress', render: (s) => (
    <div className="flex items-center gap-2 min-w-[120px]">
      <Progress value={s.completionRate} className="h-2 flex-1" />
      <span className="text-xs font-medium">{s.completionRate}%</span>
    </div>
  )},
  { key: 'isActive', title: 'Status', render: (s) => <Badge variant="outline" className={s.isActive ? 'border-emerald-500/30 text-emerald-500' : 'border-red-500/30 text-red-500'}>{s.isActive ? 'Active' : 'Inactive'}</Badge> },
];

export default function TeacherStudentsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const { data, isLoading } = useQuery({ queryKey: ['teacher-students', page, pageSize, debouncedSearch], queryFn: () => getStudents({ page, pageSize, search: debouncedSearch }) });

  return (
    <div>
      <PageHeader title="My Students" description="Students assigned to you">
        <Link href="/teacher/students/create"><Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"><Plus className="h-4 w-4 mr-2" /> Add Student</Button></Link>
      </PageHeader>
      <DataTable columns={columns} data={data?.data ?? []} total={data?.total ?? 0} page={page} pageSize={pageSize} totalPages={data?.totalPages ?? 1} isLoading={isLoading} searchPlaceholder="Search students..." onSearchChange={setSearch} onPageChange={setPage} onPageSizeChange={setPageSize} />
    </div>
  );
}
