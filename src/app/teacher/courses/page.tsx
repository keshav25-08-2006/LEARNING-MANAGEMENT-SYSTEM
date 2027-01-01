'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCourses, createCourse, updateCourse } from '@/lib/api-service';
import { COURSE_CATEGORIES } from '@/constants/navigation';
import { Course } from '@/types';
import { Plus, BookOpen, Users, Clock, Loader2, Pencil, Search } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';

export default function TeacherCoursesPage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [duration, setDuration] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');

  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editStatus, setEditStatus] = useState<'draft' | 'published' | 'archived'>('draft');
  const qc = useQueryClient();

  const openEditDialog = (course: Course) => {
    setEditingCourse(course);
    setEditTitle(course.title);
    setEditDescription(course.description || '');
    setEditCategory(course.category || '');
    setEditDuration(course.duration || '');
    setEditStatus(course.status);
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['teacher-courses', debouncedSearch],
    queryFn: () => getCourses({ page: 1, pageSize: 50, search: debouncedSearch }),
  });

  const createMutation = useMutation({
    mutationFn: () => createCourse({ title, description, category, duration, status }),
    onSuccess: () => {
      toast.success('Course created and assigned to you!');
      qc.invalidateQueries({ queryKey: ['teacher-courses'] });
      qc.invalidateQueries({ queryKey: ['teacher-stats'] });
      setOpen(false);
      setTitle('');
      setDescription('');
      setCategory('');
      setDuration('');
      setStatus('draft');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to create course')),
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      updateCourse(editingCourse!.id, {
        title: editTitle,
        description: editDescription,
        category: editCategory,
        duration: editDuration,
        status: editStatus,
      }),
    onSuccess: () => {
      toast.success('Course updated!');
      qc.invalidateQueries({ queryKey: ['teacher-courses'] });
      qc.invalidateQueries({ queryKey: ['teacher-stats'] });
      setEditingCourse(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update course')),
  });

  return (
    <div>
      <PageHeader title="My Courses" description="Courses you are teaching">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Course
        </Button>
      </PageHeader>

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Search my courses"
          placeholder="Search my courses..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-9"
        />
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.data.map((course, i) => (
            <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden h-full">
                <div className="h-36 bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center">
                  <BookOpen className="h-10 w-10 text-violet-500/50 group-hover:scale-110 transition-transform" />
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs">{course.category || 'General'}</Badge>
                    <Badge variant="outline" className={course.status === 'published' ? 'border-emerald-500/30 text-emerald-500' : 'border-amber-500/30 text-amber-500'}>
                      {course.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-base mt-2">{course.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {course.enrolledCount}</span>
                      <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {course.modulesCount} modules</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {course.duration || '—'}</span>
                    </div>
                    <Button variant="outline" size="sm" className="gap-1" onClick={() => openEditDialog(course)}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {data?.data.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-12">{search ? 'No courses match your search.' : 'No courses assigned yet.'}</p>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create New Course</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Course title" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as string)}>
                  <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>{COURSE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Duration</Label>
                <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 8 weeks" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as 'draft' | 'published')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!title.trim() || createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Create Course
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingCourse)} onOpenChange={(v) => !v && setEditingCourse(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Course</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Course title" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={editCategory} onValueChange={(v) => setEditCategory(v as string)}>
                  <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>{COURSE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Duration</Label>
                <Input value={editDuration} onChange={(e) => setEditDuration(e.target.value)} placeholder="e.g. 8 weeks" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={editStatus} onValueChange={(v) => setEditStatus(v as 'draft' | 'published' | 'archived')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingCourse(null)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!editTitle.trim() || updateMutation.isPending}
              onClick={() => updateMutation.mutate()}
            >
              {updateMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
