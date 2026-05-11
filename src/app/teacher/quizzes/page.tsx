'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getQuizzes } from '@/lib/mock-api';
import { Quiz } from '@/types';
import { Plus, Clock, HelpCircle } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';

const columns: Column<Quiz>[] = [
  { key: 'title', title: 'Quiz', render: (q) => <div><p className="font-medium text-sm">{q.title}</p><p className="text-xs text-muted-foreground">{q.courseName}</p></div> },
  { key: 'totalQuestions', title: 'Questions', render: (q) => <span className="flex items-center gap-1"><HelpCircle className="h-3 w-3" />{q.totalQuestions}</span> },
  { key: 'duration', title: 'Duration', render: (q) => <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{q.duration} min</span> },
  { key: 'totalMarks', title: 'Total Marks' },
  { key: 'attemptsCount', title: 'Attempts' },
  { key: 'status', title: 'Status', render: (q) => <Badge variant="outline" className={q.status === 'active' ? 'border-emerald-500/30 text-emerald-500' : 'border-red-500/30 text-red-500'}>{q.status}</Badge> },
];

export default function TeacherQuizzesPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const { data, isLoading } = useQuery({ queryKey: ['quizzes', page, pageSize, debouncedSearch], queryFn: () => getQuizzes({ page, pageSize, search: debouncedSearch }) });

  return (
    <div>
      <PageHeader title="Quizzes" description="Create and manage quizzes">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"><Plus className="h-4 w-4 mr-2" /> Create Quiz</Button>
      </PageHeader>
      <DataTable columns={columns} data={data?.data ?? []} total={data?.total ?? 0} page={page} pageSize={pageSize} totalPages={data?.totalPages ?? 1} isLoading={isLoading} searchPlaceholder="Search quizzes..." onSearchChange={setSearch} onPageChange={setPage} onPageSizeChange={setPageSize} />
    </div>
  );
}
