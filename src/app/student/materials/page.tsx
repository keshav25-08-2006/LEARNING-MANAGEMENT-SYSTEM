'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { MaterialCard } from '@/components/shared/material-card';
import { ErrorState } from '@/components/shared/error-state';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getStudyMaterials } from '@/lib/api-service';
import { Search, Loader2 } from 'lucide-react';
import { MaterialType } from '@/types';
import { useDebounce } from '@/hooks/use-utils';

const typeFilters: { label: string; value: MaterialType | 'all' }[] = [
  { label: 'All Types', value: 'all' },
  { label: 'PDF', value: 'pdf' },
  { label: 'Video', value: 'video' },
  { label: 'PPT', value: 'presentation' },
  { label: 'DOC', value: 'document' },
  { label: 'ZIP', value: 'archive' },
  { label: 'Image', value: 'image' },
];

export default function StudentMaterialsPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['student-materials', debouncedSearch, typeFilter],
    queryFn: () =>
      getStudyMaterials({
        page: 1,
        pageSize: 50,
        search: debouncedSearch,
        ...(typeFilter !== 'all' ? { type: typeFilter } : {}),
      }),
  });

  const materials = data?.data || [];

  return (
    <div>
      <PageHeader title="Study Materials" description="Access your course notes, PDFs, and resources" />

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search materials..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as string)}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>{typeFilters.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {materials.map((mat, i) => (
            <motion.div key={mat.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <MaterialCard material={mat} showCourse />
            </motion.div>
          ))}
          {materials.length === 0 && (
            <div className="col-span-2 text-center py-12 text-muted-foreground">No materials found.</div>
          )}
        </div>
      )}
    </div>
  );
}
