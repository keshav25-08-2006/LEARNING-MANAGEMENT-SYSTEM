'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { MaterialCard } from '@/components/shared/material-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getStudyMaterials } from '@/lib/mock-api';
import { Plus, Search, Upload } from 'lucide-react';
import { MaterialType } from '@/types';

const typeFilters: { label: string; value: MaterialType | 'all' }[] = [
  { label: 'All Types', value: 'all' },
  { label: 'PDF', value: 'pdf' }, { label: 'DOC', value: 'doc' },
  { label: 'PPT', value: 'ppt' }, { label: 'ZIP', value: 'zip' },
  { label: 'E-Book', value: 'ebook' }, { label: 'Link', value: 'link' },
];

export default function TeacherMaterialsPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const { data } = useQuery({ queryKey: ['materials', search], queryFn: () => getStudyMaterials({ page: 1, pageSize: 50, search }) });

  const filtered = (data?.data || []).filter(m => typeFilter === 'all' || m.type === typeFilter);

  return (
    <div>
      <PageHeader title="Study Materials" description="Upload and manage course materials" actions={
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2"><Upload className="h-4 w-4" /> Upload Material</Button>
      } />

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search materials..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as string)}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>{typeFilters.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((mat, i) => (
          <motion.div key={mat.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <MaterialCard material={mat} showCourse />
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-2 text-center py-12 text-muted-foreground">No materials found.</div>
        )}
      </div>
    </div>
  );
}
