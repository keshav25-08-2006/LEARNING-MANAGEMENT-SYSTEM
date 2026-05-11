'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getAssignments } from '@/lib/mock-api';
import { Assignment } from '@/types';
import { Plus, Calendar } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';

const columns: Column<Assignment>[] = [
  { key: 'title', title: 'Assignment', render: (a) => <div><p className="font-medium text-sm">{a.title}</p><p className="text-xs text-muted-foreground">{a.courseName}</p></div> },
  { key: 'dueDate', title: 'Due Date', render: (a) => <span className="flex items-center gap-1 text-sm"><Calendar className="h-3 w-3" />{a.dueDate}</span> },
  { key: 'totalMarks', title: 'Marks', render: (a) => <span className="font-medium">{a.totalMarks}</span> },
  { key: 'submissionsCount', title: 'Submissions', render: (a) => <span className="font-medium">{a.submissionsCount}</span> },
  { key: 'status', title: 'Status', render: (a) => <Badge variant="outline" className={a.status === 'active' ? 'border-emerald-500/30 text-emerald-500' : a.status === 'closed' ? 'border-red-500/30 text-red-500' : 'border-amber-500/30 text-amber-500'}>{a.status}</Badge> },
];

export default function TeacherAssignmentsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const { data, isLoading } = useQuery({ queryKey: ['assignments', page, pageSize, debouncedSearch], queryFn: () => getAssignments({ page, pageSize, search: debouncedSearch }) });

  return (
    <div>
      <PageHeader title="Assignments" description="Manage your assignments">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"><Plus className="h-4 w-4 mr-2" /> Create Assignment</Button>
      </PageHeader>
      <DataTable columns={columns} data={data?.data ?? []} total={data?.total ?? 0} page={page} pageSize={pageSize} totalPages={data?.totalPages ?? 1} isLoading={isLoading} searchPlaceholder="Search assignments..." onSearchChange={setSearch} onPageChange={setPage} onPageSizeChange={setPageSize} />
    </div>
  );
}
