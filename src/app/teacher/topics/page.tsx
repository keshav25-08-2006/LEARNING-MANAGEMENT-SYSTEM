'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ProgressTracker } from '@/components/shared/progress-tracker';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/shared/status-badge';
import {
  getCourses,
  getCourseModules,
  createModule,
  updateModule,
  deleteModule,
  createTopic,
  updateTopic,
  updateTopicStatus,
  addTopicNote,
} from '@/lib/api-service';
import { CourseModule, CourseTopic, TopicStatus } from '@/types';
import { CheckCircle2, ChevronDown, Unlock, Lock, BookOpen, Plus, Loader2, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function TeacherTopicsPage() {
  const qc = useQueryClient();
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const [summary, setSummary] = useState('');
  const [noteText, setNoteText] = useState('');

  const [modDialogOpen, setModDialogOpen] = useState(false);
  const [modTitle, setModTitle] = useState('');
  const [modDesc, setModDesc] = useState('');

  const [topicDialogModuleId, setTopicDialogModuleId] = useState<string | null>(null);
  const [topicTitle, setTopicTitle] = useState('');
  const [topicDesc, setTopicDesc] = useState('');

  const [editingModule, setEditingModule] = useState<CourseModule | null>(null);
  const [editModTitle, setEditModTitle] = useState('');
  const [editModDesc, setEditModDesc] = useState('');
  const [editModOrder, setEditModOrder] = useState('1');

  const [editingTopic, setEditingTopic] = useState<CourseTopic | null>(null);
  const [editTopicTitle, setEditTopicTitle] = useState('');
  const [editTopicDesc, setEditTopicDesc] = useState('');
  const [editTopicOrder, setEditTopicOrder] = useState('1');

  const openEditModule = (mod: CourseModule) => {
    setEditingModule(mod);
    setEditModTitle(mod.title);
    setEditModDesc(mod.description || '');
    setEditModOrder(String(mod.order));
  };

  const openEditTopic = (topic: CourseTopic) => {
    setEditingTopic(topic);
    setEditTopicTitle(topic.title);
    setEditTopicDesc(topic.description || '');
    setEditTopicOrder(String(topic.order));
  };

  const { data: coursesData, isError: coursesError, refetch: refetchCourses } = useQuery({
    queryKey: ['teacher-courses-topics'],
    queryFn: () => getCourses({ page: 1, pageSize: 50 }),
  });

  const courses = coursesData?.data || [];
  const activeCourseId = selectedCourseId || courses[0]?.id || '';

  const { data: modules = [], isLoading, isError: modulesError, refetch: refetchModules } = useQuery({
    queryKey: ['modules', activeCourseId],
    queryFn: () => getCourseModules(activeCourseId),
    enabled: Boolean(activeCourseId),
  });

  const statusMutation = useMutation({
    mutationFn: ({ topicId, status, text }: { topicId: string; status: TopicStatus; text?: string }) =>
      updateTopicStatus(topicId, status, text),
    onSuccess: () => {
      toast.success('Topic updated!');
      qc.invalidateQueries({ queryKey: ['modules', activeCourseId] });
      setSummary('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update topic')),
  });

  const noteMutation = useMutation({
    mutationFn: ({ topicId, content }: { topicId: string; content: string }) =>
      addTopicNote(topicId, content),
    onSuccess: () => {
      toast.success('Note added!');
      setNoteText('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to add note')),
  });

  const createModMutation = useMutation({
    mutationFn: () =>
      createModule(activeCourseId, { title: modTitle, description: modDesc, order: modules.length + 1 }),
    onSuccess: () => {
      toast.success('Module created!');
      qc.invalidateQueries({ queryKey: ['modules', activeCourseId] });
      setModDialogOpen(false);
      setModTitle('');
      setModDesc('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to create module')),
  });

  const createTopicMutation = useMutation({
    mutationFn: () => {
      const targetMod = modules.find((m) => m.id === topicDialogModuleId);
      return createTopic(topicDialogModuleId!, {
        title: topicTitle,
        description: topicDesc,
        order: (targetMod?.topics.length || 0) + 1,
      });
    },
    onSuccess: () => {
      toast.success('Topic created!');
      qc.invalidateQueries({ queryKey: ['modules', activeCourseId] });
      setTopicDialogModuleId(null);
      setTopicTitle('');
      setTopicDesc('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to create topic')),
  });

  const updateModMutation = useMutation({
    mutationFn: () =>
      updateModule(editingModule!.id, {
        title: editModTitle,
        description: editModDesc,
        order: Number(editModOrder) || 0,
      }),
    onSuccess: () => {
      toast.success('Module updated!');
      qc.invalidateQueries({ queryKey: ['modules', activeCourseId] });
      setEditingModule(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update module')),
  });

  const updateTopicMutation = useMutation({
    mutationFn: () =>
      updateTopic(editingTopic!.id, {
        title: editTopicTitle,
        description: editTopicDesc,
        order: Number(editTopicOrder) || 0,
      }),
    onSuccess: () => {
      toast.success('Topic updated!');
      qc.invalidateQueries({ queryKey: ['modules', activeCourseId] });
      setEditingTopic(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update topic')),
  });

  const deleteModuleMutation = useMutation({
    mutationFn: deleteModule,
    onSuccess: () => {
      toast.success('Module deleted');
      qc.invalidateQueries({ queryKey: ['modules', activeCourseId] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to delete module')),
  });

  if (coursesError) {
    return (
      <div>
        <PageHeader title="Topic Progress" description="Manage course module and topic completion" />
        <ErrorState onRetry={() => refetchCourses()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Topic Progress"
        description="Manage course modules, topics, and completion status"
        actions={
          activeCourseId ? (
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2" onClick={() => setModDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Add Module
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 max-w-sm">
        <Label className="mb-2 block text-xs text-muted-foreground">Select Course</Label>
        <Select value={activeCourseId} onValueChange={(v) => { setSelectedCourseId(v as string); setExpandedTopic(null); }}>
          <SelectTrigger><SelectValue placeholder="Choose a course...">{courses.find((course) => course.id === activeCourseId)?.title}</SelectValue></SelectTrigger>
          <SelectContent>
            {courses.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {modulesError ? (
        <ErrorState onRetry={() => refetchModules()} />
      ) : isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>
      ) : (
        <>
          {modules.length > 0 && <div className="mb-6"><ProgressTracker modules={modules} /></div>}

          <div className="space-y-6">
            {modules.map((mod) => (
              <motion.div key={mod.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 text-violet-600 font-bold text-sm">
                        {mod.order}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-base">{mod.title}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {mod.topics.filter((t) => t.status === 'completed').length}/{mod.topics.length} completed
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="gap-1" onClick={() => openEditModule(mod)}>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Button>
                        <Button variant="outline" size="sm" className="gap-1 text-destructive" disabled={deleteModuleMutation.isPending} onClick={() => { if (confirm(`Delete module "${mod.title}" and its topics?`)) deleteModuleMutation.mutate(mod.id); }}>
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </Button>
                        <Button variant="outline" size="sm" className="gap-1" onClick={() => setTopicDialogModuleId(mod.id)}>
                          <Plus className="h-3.5 w-3.5" /> Add Topic
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {mod.topics.map((topic, i) => (
                      <div key={topic.id} className="border rounded-lg p-3">
                        <div
                          className="flex items-center gap-3 cursor-pointer"
                          onClick={() => {
                            const next = expandedTopic === topic.id ? null : topic.id;
                            setExpandedTopic(next);
                            setSummary(next ? topic.teacherSummary || '' : '');
                          }}
                        >
                          <span
                            className={cn(
                              'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold shrink-0',
                              topic.status === 'completed' && 'bg-emerald-500/10 text-emerald-600',
                              topic.status === 'unlocked' && 'bg-indigo-500/10 text-indigo-600',
                              topic.status === 'locked' && 'bg-gray-500/10 text-gray-500',
                            )}
                          >
                            {i + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{topic.title}</p>
                            <p className="text-xs text-muted-foreground">{topic.description}</p>
                          </div>
                          <StatusBadge status={topic.status} />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1 px-2"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditTopic(topic);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Button>
                          <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', expandedTopic === topic.id && 'rotate-180')} />
                        </div>

                        {expandedTopic === topic.id && (
                          <div className="mt-3 pt-3 border-t space-y-3">
                            {topic.teacherSummary && (
                              <div className="flex gap-2 text-sm">
                                <BookOpen className="h-4 w-4 text-violet-500 mt-0.5 shrink-0" />
                                <p className="text-muted-foreground">
                                  <span className="font-medium text-foreground">Summary:</span> {topic.teacherSummary}
                                </p>
                              </div>
                            )}

                            <div className="space-y-2">
                              <Label className="text-xs">Teaching Summary & Status</Label>
                              <Textarea
                                placeholder="Add teaching summary..."
                                value={summary}
                                onChange={(e) => setSummary(e.target.value)}
                                className="text-sm"
                                rows={2}
                              />
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-1"
                                  disabled={statusMutation.isPending}
                                  onClick={() => statusMutation.mutate({ topicId: topic.id, status: 'locked', text: summary || undefined })}
                                >
                                  <Lock className="h-3.5 w-3.5" /> Lock
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-1"
                                  disabled={statusMutation.isPending}
                                  onClick={() => statusMutation.mutate({ topicId: topic.id, status: 'unlocked', text: summary || undefined })}
                                >
                                  <Unlock className="h-3.5 w-3.5" /> Unlock
                                </Button>
                                <Button
                                  size="sm"
                                  className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                                  disabled={statusMutation.isPending}
                                  onClick={() => statusMutation.mutate({ topicId: topic.id, status: 'completed', text: summary || undefined })}
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-2 pt-2 border-t">
                              <Label className="text-xs flex items-center gap-1"><MessageSquare className="h-3 w-3" /> Add Class Note</Label>
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Post a note for students..."
                                  value={noteText}
                                  onChange={(e) => setNoteText(e.target.value)}
                                />
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  disabled={!noteText.trim() || noteMutation.isPending}
                                  onClick={() => noteMutation.mutate({ topicId: topic.id, content: noteText })}
                                >
                                  Post
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {mod.topics.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-3">No topics in this module yet.</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            {activeCourseId && modules.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-12">No modules yet for this course.</p>
            )}
            {courses.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-12">No courses found.</p>
            )}
          </div>
        </>
      )}

      <Dialog open={modDialogOpen} onOpenChange={setModDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Module</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={modTitle} onChange={(e) => setModTitle(e.target.value)} placeholder="e.g. Getting Started" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={modDesc} onChange={(e) => setModDesc(e.target.value)} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModDialogOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!modTitle.trim() || createModMutation.isPending}
              onClick={() => createModMutation.mutate()}
            >
              {createModMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Create Module
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(topicDialogModuleId)} onOpenChange={(v) => !v && setTopicDialogModuleId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Topic</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={topicTitle} onChange={(e) => setTopicTitle(e.target.value)} placeholder="e.g. Introduction to HTML" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={topicDesc} onChange={(e) => setTopicDesc(e.target.value)} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTopicDialogModuleId(null)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!topicTitle.trim() || createTopicMutation.isPending}
              onClick={() => createTopicMutation.mutate()}
            >
              {createTopicMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Create Topic
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingModule)} onOpenChange={(v) => !v && setEditingModule(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Module</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={editModTitle} onChange={(e) => setEditModTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={editModDesc} onChange={(e) => setEditModDesc(e.target.value)} rows={2} />
            </div>
            <div className="space-y-2 w-32">
              <Label>Order</Label>
              <Input type="number" min={0} value={editModOrder} onChange={(e) => setEditModOrder(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingModule(null)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!editModTitle.trim() || updateModMutation.isPending}
              onClick={() => updateModMutation.mutate()}
            >
              {updateModMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingTopic)} onOpenChange={(v) => !v && setEditingTopic(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Topic</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={editTopicTitle} onChange={(e) => setEditTopicTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={editTopicDesc} onChange={(e) => setEditTopicDesc(e.target.value)} rows={2} />
            </div>
            <div className="space-y-2 w-32">
              <Label>Order</Label>
              <Input type="number" min={0} value={editTopicOrder} onChange={(e) => setEditTopicOrder(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingTopic(null)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!editTopicTitle.trim() || updateTopicMutation.isPending}
              onClick={() => updateTopicMutation.mutate()}
            >
              {updateTopicMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
