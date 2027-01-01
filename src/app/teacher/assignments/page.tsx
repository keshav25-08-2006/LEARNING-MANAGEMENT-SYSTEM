'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  getAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getCourses,
  getAssignmentSubmissions,
  gradeSubmission,
} from '@/lib/api-service';
import { Assignment, AssignmentStatus } from '@/types';
import { Plus, Calendar, Loader2, Eye, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';

export default function TeacherAssignmentsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const qc = useQueryClient();

  const [open, setOpen] = useState(false);
  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [totalMarks, setTotalMarks] = useState('100');
  const [status, setStatus] = useState<AssignmentStatus>('published');

  const [reviewAssignment, setReviewAssignment] = useState<Assignment | null>(null);
  const [gradeDrafts, setGradeDrafts] = useState<Record<string, { marks: string; feedback: string }>>({});

  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editTotalMarks, setEditTotalMarks] = useState('100');
  const [editStatus, setEditStatus] = useState<AssignmentStatus>('published');

  const openEditAssignment = (a: Assignment) => {
    setEditingAssignment(a);
    setEditTitle(a.title);
    setEditDescription(a.description || '');
    setEditDueDate(a.dueDate || '');
    setEditTotalMarks(String(a.totalMarks));
    setEditStatus(a.status);
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['assignments', page, pageSize, debouncedSearch],
    queryFn: () => getAssignments({ page, pageSize, search: debouncedSearch }),
  });

  const { data: coursesData } = useQuery({
    queryKey: ['teacher-courses-assignments'],
    queryFn: () => getCourses({ page: 1, pageSize: 50 }),
    enabled: open,
  });

  const { data: submissions = [], isLoading: loadingSubs } = useQuery({
    queryKey: ['assignment-submissions', reviewAssignment?.id],
    queryFn: () => getAssignmentSubmissions(reviewAssignment!.id),
    enabled: Boolean(reviewAssignment),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createAssignment({
        courseId,
        title,
        description,
        dueDate: dueDate || undefined,
        totalMarks: Number(totalMarks) || 100,
        status,
      }),
    onSuccess: () => {
      toast.success('Assignment created!');
      qc.invalidateQueries({ queryKey: ['assignments'] });
      qc.invalidateQueries({ queryKey: ['teacher-stats'] });
      setOpen(false);
      setTitle('');
      setDescription('');
      setCourseId('');
      setDueDate('');
      setTotalMarks('100');
      setStatus('published');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to create assignment')),
  });

  const gradeMutation = useMutation({
    mutationFn: ({ id, marks, feedback }: { id: string; marks: number; feedback: string }) =>
      gradeSubmission(id, marks, feedback),
    onSuccess: () => {
      toast.success('Submission graded!');
      qc.invalidateQueries({ queryKey: ['assignment-submissions', reviewAssignment?.id] });
      qc.invalidateQueries({ queryKey: ['teacher-stats'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to grade submission')),
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      updateAssignment(editingAssignment!.id, {
        title: editTitle,
        description: editDescription,
        dueDate: editDueDate || undefined,
        totalMarks: Number(editTotalMarks) || 100,
        status: editStatus,
      }),
    onSuccess: () => {
      toast.success('Assignment updated!');
      qc.invalidateQueries({ queryKey: ['assignments'] });
      qc.invalidateQueries({ queryKey: ['teacher-stats'] });
      setEditingAssignment(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update assignment')),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAssignment,
    onSuccess: () => {
      toast.success('Assignment deleted');
      qc.invalidateQueries({ queryKey: ['assignments'] });
      qc.invalidateQueries({ queryKey: ['teacher-stats'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to delete assignment')),
  });

  const columns: Column<Assignment>[] = useMemo(
    () => [
      {
        key: 'title',
        title: 'Assignment',
        render: (a) => (
          <div>
            <p className="font-medium text-sm">{a.title}</p>
            <p className="text-xs text-muted-foreground">{a.courseName}</p>
          </div>
        ),
      },
      {
        key: 'dueDate',
        title: 'Due Date',
        render: (a) => (
          <span className="flex items-center gap-1 text-sm">
            <Calendar className="h-3 w-3" /> {a.dueDate || '—'}
          </span>
        ),
      },
      { key: 'totalMarks', title: 'Marks', render: (a) => <span className="font-medium">{a.totalMarks}</span> },
      { key: 'submissionsCount', title: 'Submissions', render: (a) => <span className="font-medium">{a.submissionsCount}</span> },
      {
        key: 'status',
        title: 'Status',
        render: (a) => (
          <Badge
            variant="outline"
            className={
              a.status === 'published'
                ? 'border-emerald-500/30 text-emerald-500'
                : a.status === 'closed'
                ? 'border-red-500/30 text-red-500'
                : 'border-amber-500/30 text-amber-500'
            }
          >
            {a.status}
          </Badge>
        ),
      },
      {
        key: 'actions',
        title: 'Actions',
        render: (a) => (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1" onClick={() => openEditAssignment(a)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button variant="outline" size="sm" className="gap-1" onClick={() => setReviewAssignment(a)}>
              <Eye className="h-3.5 w-3.5" /> Submissions
            </Button>
            <Button variant="outline" size="sm" className="gap-1 text-destructive" disabled={deleteMutation.isPending} onClick={() => { if (confirm(`Delete assignment "${a.title}" and its submissions?`)) deleteMutation.mutate(a.id); }}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        ),
      },
    ],
    [deleteMutation],
  );

  const courses = coursesData?.data || [];

  return (
    <div>
      <PageHeader title="Assignments" description="Create assignments and grade student submissions">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Create Assignment
        </Button>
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
          searchPlaceholder="Search assignments..."
          onSearchChange={setSearch}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Assignment</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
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
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Build a REST API" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Total Marks</Label>
                <Input type="number" min={1} value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as AssignmentStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!courseId || !title.trim() || createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(reviewAssignment)} onOpenChange={(v) => !v && setReviewAssignment(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Submissions — {reviewAssignment?.title}</DialogTitle>
          </DialogHeader>
          {loadingSubs ? (
            <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-violet-500" /></div>
          ) : submissions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No submissions yet.</p>
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => {
                const draft = gradeDrafts[sub.id] ?? {
                  marks: sub.marks !== undefined ? String(sub.marks) : '',
                  feedback: sub.feedback || '',
                };
                return (
                  <div key={sub.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{sub.studentName}</p>
                        <p className="text-xs text-muted-foreground">{sub.studentEmail}</p>
                      </div>
                      <Badge variant="outline">{sub.status}</Badge>
                    </div>
                    {sub.content && <p className="text-sm bg-muted/40 p-2 rounded">{sub.content}</p>}
                    {sub.fileUrl && (
                      <a href={sub.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-violet-600 hover:underline inline-block">
                        View attached link/file →
                      </a>
                    )}
                    <div className="grid sm:grid-cols-3 gap-2 pt-1">
                      <Input
                        type="number"
                        placeholder={`Marks / ${reviewAssignment?.totalMarks}`}
                        value={draft.marks}
                        onChange={(e) =>
                          setGradeDrafts((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, marks: e.target.value },
                          }))
                        }
                      />
                      <Input
                        placeholder="Feedback..."
                        value={draft.feedback}
                        onChange={(e) =>
                          setGradeDrafts((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, feedback: e.target.value },
                          }))
                        }
                        className="sm:col-span-1"
                      />
                      <Button
                        size="sm"
                        className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                        disabled={!draft.marks || gradeMutation.isPending}
                        onClick={() =>
                          gradeMutation.mutate({
                            id: sub.id,
                            marks: Number(draft.marks),
                            feedback: draft.feedback,
                          })
                        }
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Save Grade
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingAssignment)} onOpenChange={(v) => !v && setEditingAssignment(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Assignment</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} rows={3} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input type="date" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Total Marks</Label>
                <Input type="number" min={1} value={editTotalMarks} onChange={(e) => setEditTotalMarks(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={editStatus} onValueChange={(v) => setEditStatus(v as AssignmentStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingAssignment(null)}>Cancel</Button>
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
