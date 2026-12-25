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
import { getCourses, createCourse, updateCourse, deleteCourse, getTeachers, assignTeacherToCourse } from '@/lib/api-service';
import { COURSE_CATEGORIES } from '@/constants/navigation';
import { Plus, Search, BookOpen, Users, Clock, Loader2, Edit } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';
import { Course } from '@/types';

export default function AdminCoursesPage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [open, setOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [duration, setDuration] = useState('');
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('draft');
  const [teacherProfileId, setTeacherProfileId] = useState('');
  const qc = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['courses', debouncedSearch],
    queryFn: () => getCourses({ page: 1, pageSize: 50, search: debouncedSearch }),
  });

  const { data: teachersData } = useQuery({
    queryKey: ['teachers-select'],
    queryFn: () => getTeachers({ page: 1, pageSize: 100 }),
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const course = await createCourse({ title, description, category, duration, status });
      if (teacherProfileId && teacherProfileId !== 'none') {
        await assignTeacherToCourse(course.id, teacherProfileId);
      }
      return course;
    },
    onSuccess: () => {
      toast.success('Course created');
      qc.invalidateQueries({ queryKey: ['courses'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setOpen(false);
      setTitle('');
      setDescription('');
      setCategory('');
      setDuration('');
      setStatus('draft');
      setTeacherProfileId('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to create course')),
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!editingCourse) throw new Error('Select a course to edit');
      return updateCourse(editingCourse.id, {
        title,
        description,
        category,
        duration,
        status,
        teacherId: teacherProfileId || 'none',
      });
    },
    onSuccess: () => {
      toast.success('Course updated');
      qc.invalidateQueries({ queryKey: ['courses'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setOpen(false);
      setEditingCourse(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update course')),
  });

  const deleteMutation = useMutation({
    mutationFn: (courseId: string) => deleteCourse(courseId),
    onSuccess: () => {
      toast.success('Course archived');
      qc.invalidateQueries({ queryKey: ['courses'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setOpen(false);
      setEditingCourse(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to delete course')),
  });

  const openCreateDialog = () => {
    setEditingCourse(null);
    setTitle('');
    setDescription('');
    setCategory('');
    setDuration('');
    setStatus('draft');
    setTeacherProfileId('');
    setOpen(true);
  };

  const openEditDialog = (course: Course) => {
    setEditingCourse(course);
    setTitle(course.title);
    setDescription(course.description);
    setCategory(course.category);
    setDuration(course.duration);
    setStatus(course.status);
    setTeacherProfileId(course.teacherId || 'none');
    setOpen(true);
  };

  const teachers = (teachersData?.data || []).filter((t) => t.teacherProfileId);

  return (
    <div>
      <PageHeader title="Courses" description="Manage all courses">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" /> Create Course
        </Button>
      </PageHeader>

      <div className="relative max-w-md mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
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
                <div className="h-40 bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center">
                  <BookOpen className="h-12 w-12 text-violet-500/50 group-hover:scale-110 transition-transform" />
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs">{course.category || 'General'}</Badge>
                    <Badge
                      variant="outline"
                      className={
                        course.status === 'published'
                          ? 'border-emerald-500/30 text-emerald-500'
                          : course.status === 'draft'
                          ? 'border-amber-500/30 text-amber-500'
                          : 'border-red-500/30 text-red-500'
                      }
                    >
                      {course.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-base mt-2 line-clamp-2">{course.title}</CardTitle>
                  {course.teacherName && <p className="text-xs text-muted-foreground">{course.teacherName}</p>}
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{course.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {course.enrolledCount}</span>
                    <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {course.modulesCount} modules</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {course.duration || '—'}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => openEditDialog(course)}
                  >
                    <Edit className="h-3.5 w-3.5 mr-2" /> Edit Course
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {data?.data.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-12">No courses found.</p>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingCourse ? 'Edit Course' : 'Create Course'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Full Stack Web Development" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Course overview..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as string)}>
                  <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    {COURSE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    {editingCourse?.category && !COURSE_CATEGORIES.includes(editingCourse.category as (typeof COURSE_CATEGORIES)[number]) && (
                      <SelectItem value={editingCourse.category}>{editingCourse.category}</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Duration</Label>
                <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 12 weeks" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as 'draft' | 'published' | 'archived')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assign Teacher (optional)</Label>
                <Select value={teacherProfileId || 'none'} onValueChange={(v) => setTeacherProfileId(v as string)}>
                  <SelectTrigger><SelectValue placeholder="Select teacher" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {teachers.map((t) => (
                      <SelectItem key={t.teacherProfileId!} value={t.teacherProfileId!}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!title.trim() || createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
              onClick={() => editingCourse ? updateMutation.mutate() : createMutation.mutate()}
            >
              {(createMutation.isPending || updateMutation.isPending || deleteMutation.isPending) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editingCourse ? 'Save Changes' : 'Create Course'}
            </Button>
            {editingCourse && (
              <Button
                variant="destructive"
                disabled={createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
                onClick={() => {
                  if (confirm(`Delete ${editingCourse.title}? The course will be archived so student enrollments and course content are preserved.`)) {
                    deleteMutation.mutate(editingCourse.id);
                  }
                }}
              >
                {deleteMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Delete Course
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
