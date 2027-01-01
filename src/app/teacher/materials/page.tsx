'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { MaterialCard } from '@/components/shared/material-card';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getStudyMaterials, createStudyMaterial, deleteStudyMaterial, getCourses } from '@/lib/api-service';
import { Search, Upload, Loader2 } from 'lucide-react';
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

export default function TeacherMaterialsPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [type, setType] = useState<MaterialType>('pdf');
  const [fileUrl, setFileUrl] = useState('');
  const debouncedSearch = useDebounce(search);
  const qc = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['materials', debouncedSearch, typeFilter],
    queryFn: () =>
      getStudyMaterials({
        page: 1,
        pageSize: 50,
        search: debouncedSearch,
        ...(typeFilter !== 'all' ? { type: typeFilter } : {}),
      }),
  });

  const { data: coursesData } = useQuery({
    queryKey: ['teacher-courses-select'],
    queryFn: () => getCourses({ page: 1, pageSize: 50 }),
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: () => createStudyMaterial({ courseId, title, type, fileUrl }),
    onSuccess: () => {
      toast.success('Material added!');
      qc.invalidateQueries({ queryKey: ['materials'] });
      setOpen(false);
      setTitle('');
      setCourseId('');
      setType('pdf');
      setFileUrl('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to add material')),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStudyMaterial,
    onSuccess: () => {
      toast.success('Material deleted');
      qc.invalidateQueries({ queryKey: ['materials'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to delete material')),
  });

  const materials = data?.data || [];
  const courses = coursesData?.data || [];

  return (
    <div>
      <PageHeader
        title="Study Materials"
        description="Upload and manage course materials"
        actions={
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2" onClick={() => setOpen(true)}>
            <Upload className="h-4 w-4" /> Add Material
          </Button>
        }
      />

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
              <MaterialCard
                material={mat}
                showCourse
                onDelete={(id) => {
                  if (confirm(`Delete "${mat.title}"?`)) deleteMutation.mutate(id);
                }}
              />
            </motion.div>
          ))}
          {materials.length === 0 && (
            <div className="col-span-2 text-center py-12 text-muted-foreground">No materials found.</div>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Study Material</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Week 1 Lecture Slides" />
            </div>
            <div className="space-y-2">
              <Label>Course</Label>
              <Select value={courseId} onValueChange={(v) => setCourseId(v as string)}>
                <SelectTrigger><SelectValue placeholder="Select course">{courses.find((course) => course.id === courseId)?.title}</SelectValue></SelectTrigger>
                <SelectContent>
                  {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as MaterialType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="presentation">Presentation (PPT)</SelectItem>
                  <SelectItem value="document">Document (DOC)</SelectItem>
                  <SelectItem value="archive">Archive (ZIP)</SelectItem>
                  <SelectItem value="image">Image</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>File URL</Label>
              <Input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://example.com/resource.pdf" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!title.trim() || !courseId || !fileUrl.trim() || createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Save Material
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
