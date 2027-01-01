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
import { getQuizzes, createQuiz, updateQuiz, deleteQuiz, getQuizById, getCourses, getQuizAttempts } from '@/lib/api-service';
import { Quiz } from '@/types';
import { Plus, Clock, HelpCircle, Trash2, Loader2, Eye, Pencil } from 'lucide-react';
import { useDebounce } from '@/hooks/use-utils';

interface DraftQuestion {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  marks: number;
}

const emptyQuestion = (): DraftQuestion => ({
  question: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  marks: 5,
});

export default function TeacherQuizzesPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const qc = useQueryClient();

  const [open, setOpen] = useState(false);
  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('15');
  const [passingMarks, setPassingMarks] = useState('5');
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQuestion()]);

  const [attemptsQuiz, setAttemptsQuiz] = useState<Quiz | null>(null);

  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDuration, setEditDuration] = useState('15');
  const [editTotalMarks, setEditTotalMarks] = useState('10');
  const [editPassingMarks, setEditPassingMarks] = useState('5');
  const [editQuestions, setEditQuestions] = useState<DraftQuestion[]>([emptyQuestion()]);

  const openEditQuiz = async (q: Quiz) => {
    setEditingQuiz(q);
    setEditTitle(q.title);
    setEditDescription(q.description || '');
    setEditDuration(String(q.duration || 15));
    setEditTotalMarks(String(q.totalMarks || 0));
    setEditPassingMarks(String(q.passingMarks || 0));
    setEditQuestions([emptyQuestion()]);
    try {
      const fullQuiz = await getQuizById(q.id);
      setEditQuestions(fullQuiz.questions.length ? fullQuiz.questions.map((question) => ({
        question: question.question,
        options: [question.options[0] || '', question.options[1] || '', question.options[2] || '', question.options[3] || ''],
        correctIndex: Math.max(0, question.options.indexOf(question.correctAnswer || '')),
        marks: question.marks,
      })) : [emptyQuestion()]);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load quiz questions'));
    }
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['quizzes', page, pageSize, debouncedSearch],
    queryFn: () => getQuizzes({ page, pageSize, search: debouncedSearch }),
  });

  const { data: coursesData } = useQuery({
    queryKey: ['teacher-courses-quizzes'],
    queryFn: () => getCourses({ page: 1, pageSize: 50 }),
    enabled: open,
  });

  const { data: attempts = [], isLoading: loadingAttempts } = useQuery({
    queryKey: ['quiz-attempts', attemptsQuiz?.id],
    queryFn: () => getQuizAttempts(attemptsQuiz!.id),
    enabled: Boolean(attemptsQuiz),
  });

  const createMutation = useMutation({
    mutationFn: () => {
      const validQs = questions.filter((q) => q.question.trim());
      const totalMarks = validQs.reduce((sum, q) => sum + Number(q.marks || 1), 0);
      return createQuiz({
        courseId,
        title,
        description,
        duration: Number(duration) || 15,
        totalMarks,
        passingMarks: Number(passingMarks) || Math.ceil(totalMarks / 2),
        questions: validQs.map((q, idx) => {
          const opts = q.options.filter((o) => o.trim());
          return {
            question: q.question,
            options: opts,
            correctAnswer: q.options[q.correctIndex] || opts[0] || '',
            type: 'MULTIPLE_CHOICE',
            marks: Number(q.marks) || 1,
            order: idx + 1,
          };
        }),
      });
    },
    onSuccess: () => {
      toast.success('Quiz created!');
      qc.invalidateQueries({ queryKey: ['quizzes'] });
      setOpen(false);
      setTitle('');
      setDescription('');
      setCourseId('');
      setQuestions([emptyQuestion()]);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to create quiz')),
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      updateQuiz(editingQuiz!.id, {
        title: editTitle,
        description: editDescription,
        duration: Number(editDuration) || 15,
        totalMarks: Number(editTotalMarks) || 0,
        passingMarks: Number(editPassingMarks) || 0,
        questions: editQuestions.filter((q) => q.question.trim()).map((q, idx) => ({
          question: q.question.trim(), options: q.options.filter((option) => option.trim()),
          correctAnswer: q.options[q.correctIndex] || q.options.find((option) => option.trim()) || '',
          type: 'MULTIPLE_CHOICE', marks: Number(q.marks) || 1, order: idx + 1,
        })),
      }),
    onSuccess: () => {
      toast.success('Quiz updated!');
      qc.invalidateQueries({ queryKey: ['quizzes'] });
      setEditingQuiz(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update quiz')),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteQuiz,
    onSuccess: () => {
      toast.success('Quiz deleted');
      qc.invalidateQueries({ queryKey: ['quizzes'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to delete quiz')),
  });

  const columns: Column<Quiz>[] = useMemo(
    () => [
      {
        key: 'title',
        title: 'Quiz',
        render: (q) => (
          <div>
            <p className="font-medium text-sm">{q.title}</p>
            <p className="text-xs text-muted-foreground">{q.courseName}</p>
          </div>
        ),
      },
      {
        key: 'totalQuestions',
        title: 'Questions',
        render: (q) => (
          <span className="flex items-center gap-1">
            <HelpCircle className="h-3 w-3" /> {q.totalQuestions}
          </span>
        ),
      },
      {
        key: 'duration',
        title: 'Duration',
        render: (q) => (
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {q.duration} min
          </span>
        ),
      },
      { key: 'totalMarks', title: 'Total Marks' },
      { key: 'attemptsCount', title: 'Attempts' },
      {
        key: 'actions',
        title: 'Actions',
        render: (q) => (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1" onClick={() => openEditQuiz(q)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button variant="outline" size="sm" className="gap-1" onClick={() => setAttemptsQuiz(q)}>
              <Eye className="h-3.5 w-3.5" /> Attempts
            </Button>
            <Button variant="outline" size="sm" className="gap-1 text-destructive" disabled={deleteMutation.isPending} onClick={() => { if (confirm(`Delete quiz "${q.title}" and its attempts?`)) deleteMutation.mutate(q.id); }}>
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
      <PageHeader title="Quizzes" description="Create quizzes and review student attempts">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Create Quiz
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
          searchPlaceholder="Search quizzes..."
          onSearchChange={setSearch}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Create Quiz</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid sm:grid-cols-2 gap-3">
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
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Module 1 Quiz" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Duration (minutes)</Label>
                <Input type="number" min={1} value={duration} onChange={(e) => setDuration(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Passing Marks</Label>
                <Input type="number" min={0} value={passingMarks} onChange={(e) => setPassingMarks(e.target.value)} />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">Questions ({questions.length})</Label>
                <Button type="button" size="sm" variant="outline" onClick={() => setQuestions((q) => [...q, emptyQuestion()])}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Question
                </Button>
              </div>
              {questions.map((q, qi) => (
                <div key={qi} className="rounded-lg border p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      placeholder={`Question ${qi + 1}`}
                      value={q.question}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item, i) => (i === qi ? { ...item, question: e.target.value } : item)),
                        )
                      }
                    />
                    <Input
                      type="number"
                      min={1}
                      className="w-20"
                      value={q.marks}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item, i) => (i === qi ? { ...item, marks: Number(e.target.value) } : item)),
                        )
                      }
                    />
                    {questions.length > 1 && (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qi))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-1.5">
                        <input
                          type="radio"
                          name={`correct-${qi}`}
                          checked={q.correctIndex === oi}
                          onChange={() =>
                            setQuestions((prev) =>
                              prev.map((item, i) => (i === qi ? { ...item, correctIndex: oi } : item)),
                            )
                          }
                          title="Mark as correct answer"
                        />
                        <Input
                          placeholder={`Option ${oi + 1}`}
                          value={opt}
                          onChange={(e) =>
                            setQuestions((prev) =>
                              prev.map((item, i) => {
                                if (i !== qi) return item;
                                const nextOpts = [...item.options] as [string, string, string, string];
                                nextOpts[oi] = e.target.value;
                                return { ...item, options: nextOpts };
                              }),
                            )
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!courseId || !title.trim() || !questions.some((q) => q.question.trim()) || createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Create Quiz
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(attemptsQuiz)} onOpenChange={(v) => !v && setAttemptsQuiz(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Attempts — {attemptsQuiz?.title}</DialogTitle></DialogHeader>
          {loadingAttempts ? (
            <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-violet-500" /></div>
          ) : attempts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No attempts yet.</p>
          ) : (
            <div className="space-y-2">
              {attempts.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="text-sm font-medium">{a.studentName}</p>
                    <p className="text-xs text-muted-foreground">{a.studentEmail}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{a.status}</Badge>
                    <p className="text-xs font-medium mt-1">
                      {a.score !== null ? `${a.score} / ${attemptsQuiz?.totalMarks}` : '—'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingQuiz)} onOpenChange={(v) => !v && setEditingQuiz(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Quiz</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} rows={2} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Duration (min)</Label>
                <Input type="number" min={1} value={editDuration} onChange={(e) => setEditDuration(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Total Marks</Label>
                <Input type="number" min={0} value={editTotalMarks} onChange={(e) => setEditTotalMarks(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Passing Marks</Label>
                <Input type="number" min={0} value={editPassingMarks} onChange={(e) => setEditPassingMarks(e.target.value)} />
              </div>
            </div>
            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center justify-between"><Label>Questions</Label><Button type="button" variant="outline" size="sm" onClick={() => setEditQuestions((current) => [...current, emptyQuestion()])}><Plus className="h-3.5 w-3.5 mr-1" /> Add Question</Button></div>
              {editQuestions.map((question, index) => <div key={index} className="rounded-lg border p-3 space-y-2">
                <div className="flex items-center justify-between"><Label>Question {index + 1}</Label>{editQuestions.length > 1 && <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => setEditQuestions((current) => current.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button>}</div>
                <Textarea value={question.question} onChange={(e) => setEditQuestions((current) => current.map((item, i) => i === index ? { ...item, question: e.target.value } : item))} placeholder="Enter question" rows={2} />
                <div className="grid sm:grid-cols-2 gap-2">{question.options.map((option, optionIndex) => <div key={optionIndex} className="flex items-center gap-2"><input type="radio" name={`edit-correct-${index}`} checked={question.correctIndex === optionIndex} onChange={() => setEditQuestions((current) => current.map((item, i) => i === index ? { ...item, correctIndex: optionIndex } : item))} aria-label={`Option ${optionIndex + 1} is correct`} /><Input value={option} onChange={(e) => setEditQuestions((current) => current.map((item, i) => i === index ? { ...item, options: item.options.map((value, oi) => oi === optionIndex ? e.target.value : value) as DraftQuestion['options'] } : item))} placeholder={`Option ${optionIndex + 1}`} /></div>)}</div>
                <div className="w-28"><Label className="text-xs">Marks</Label><Input type="number" min={1} value={question.marks} onChange={(e) => setEditQuestions((current) => current.map((item, i) => i === index ? { ...item, marks: Number(e.target.value) } : item))} /></div>
              </div>)}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingQuiz(null)}>Cancel</Button>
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
