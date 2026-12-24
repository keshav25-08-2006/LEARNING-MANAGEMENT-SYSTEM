'use client';

import { useState, use } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { getCourseById, getStudyMaterials, updateTopicProgress, getMaterialDownloadUrl } from '@/lib/api-service';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Menu,
  X,
  CheckCircle2,
  Circle,
  StickyNote,
  FolderOpen,
  FileText,
  MessageSquare,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Lesson } from '@/types';
import { useLocalStorage } from '@/hooks/use-utils';

export default function CoursePlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [personalNotes, setPersonalNotes] = useLocalStorage<Record<string, string>>(`lms-notes-${id}`, {});
  const qc = useQueryClient();

  const { data: course, isLoading, isError, refetch } = useQuery({
    queryKey: ['course', id],
    queryFn: () => getCourseById(id),
  });

  const { data: materialsData } = useQuery({
    queryKey: ['course-materials', id],
    queryFn: () => getStudyMaterials({ page: 1, pageSize: 50, courseId: id }),
  });

  const progressMutation = useMutation({
    mutationFn: ({ topicId, completed }: { topicId: string; completed: boolean }) =>
      updateTopicProgress(topicId, completed ? 'completed' : 'not_started'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['course', id] });
      qc.invalidateQueries({ queryKey: ['student-courses-all'] });
      qc.invalidateQueries({ queryKey: ['student-courses'] });
      toast.success('Progress updated!');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update progress')),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (isError || !course) {
    return (
      <div className="p-4">
        <ErrorState message="Could not load this course." onRetry={() => refetch()} />
      </div>
    );
  }

  const lessons = course.lessons || [];
  const currentIndex = activeLessonId
    ? Math.max(0, lessons.findIndex((l) => l.id === activeLessonId))
    : 0;
  const currentLesson = lessons[currentIndex];
  const completedCount = lessons.filter((l) => l.isCompleted).length;
  const completionPercent = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  const sections = lessons.reduce((acc, lesson) => {
    if (!acc[lesson.sectionTitle]) acc[lesson.sectionTitle] = [];
    acc[lesson.sectionTitle].push(lesson);
    return acc;
  }, {} as Record<string, Lesson[]>);

  const materials = materialsData?.data || [];

  const handleDownloadMaterial = async (materialId: string) => {
    try {
      const url = await getMaterialDownloadUrl(materialId);
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to download resource'));
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] -m-4 lg:-m-6">
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 340, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-r bg-card flex flex-col overflow-hidden shrink-0"
          >
            <div className="p-4 border-b">
              <div className="flex items-center justify-between mb-3">
                <Link href="/student/courses" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <ChevronLeft className="h-3 w-3" /> Back
                </Link>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSidebarOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <h2 className="font-semibold text-sm line-clamp-2">{course.title}</h2>
              <div className="flex items-center gap-2 mt-2">
                <Progress value={completionPercent} className="h-1.5 flex-1" />
                <span className="text-xs font-medium text-muted-foreground">{completionPercent}%</span>
              </div>
            </div>

            <ScrollArea className="flex-1">
              <div className="p-2">
                {lessons.length === 0 ? (
                  <p className="p-4 text-xs text-muted-foreground text-center">No topics added to this course yet.</p>
                ) : (
                  Object.entries(sections).map(([sectionTitle, sectionLessons]) => (
                    <div key={sectionTitle} className="mb-2">
                      <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        <FolderOpen className="h-3 w-3" />
                        {sectionTitle}
                      </div>
                      {sectionLessons.map((lesson) => {
                        const isActive = currentLesson?.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => setActiveLessonId(lesson.id)}
                            className={cn(
                              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm transition-colors',
                              isActive ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400' : 'hover:bg-muted/50',
                            )}
                          >
                            {lesson.isCompleted ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            ) : (
                              <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className={cn('text-sm truncate', isActive && 'font-medium')}>{lesson.title}</p>
                              <span className="text-xs text-muted-foreground capitalize">{lesson.status}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        {!sidebarOpen && (
          <Button variant="ghost" size="icon" className="absolute top-3 left-3 z-10 h-8 w-8 bg-background/80" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-4 w-4" />
          </Button>
        )}

        <div className="bg-gradient-to-br from-slate-900 to-violet-950 min-h-[240px] max-h-[45vh] w-full flex items-center justify-center p-8">
          <div className="text-center text-white max-w-xl">
            <BookOpen className="h-12 w-12 mx-auto mb-3 text-violet-300" />
            <p className="text-xl font-semibold">{currentLesson ? currentLesson.title : course.title}</p>
            <p className="text-sm text-violet-200/80 mt-2">
              {currentLesson?.description || course.description || 'Select a topic from the sidebar to review its details and resources.'}
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 lg:p-6">
          {currentLesson && (
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-semibold">{currentLesson.title}</h2>
                <p className="text-sm text-muted-foreground">{currentLesson.sectionTitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={currentLesson.isCompleted}
                  disabled={progressMutation.isPending}
                  onCheckedChange={() =>
                    progressMutation.mutate({
                      topicId: currentLesson.id,
                      completed: !currentLesson.isCompleted,
                    })
                  }
                />
                <span className="text-sm">Mark complete</span>
              </div>
            </div>
          )}

          <Separator className="mb-4" />

          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
              <TabsTrigger value="resources">Resources ({materials.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-4 space-y-3">
              <p className="text-sm text-muted-foreground">
                {currentLesson?.description || course.description || 'No description available.'}
              </p>
              {currentLesson?.summary && (
                <div className="p-3 rounded-lg bg-violet-500/5 border border-violet-500/20 text-sm">
                  <p className="font-medium text-violet-600 mb-1">Instructor Summary</p>
                  <p className="text-muted-foreground">{currentLesson.summary}</p>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm">
                <Badge variant="secondary" className="capitalize">{currentLesson?.status || course.status}</Badge>
                <span className="text-muted-foreground">{course.duration || 'Self-paced'}</span>
              </div>
            </TabsContent>
            <TabsContent value="notes" className="mt-4 space-y-4">
              {currentLesson?.notes && currentLesson.notes.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" /> Class Notes
                  </p>
                  {currentLesson.notes.map((n) => (
                    <div key={n.id} className="p-3 rounded-lg border bg-muted/30 text-sm">
                      <p className="font-medium text-xs mb-1">{n.authorName}</p>
                      <p className="text-muted-foreground">{n.content}</p>
                    </div>
                  ))}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <StickyNote className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Your Personal Notes (saved locally)</span>
                </div>
                <Textarea
                  value={currentLesson ? personalNotes[currentLesson.id] || '' : ''}
                  onChange={(e) => {
                    if (!currentLesson) return;
                    setPersonalNotes({ ...personalNotes, [currentLesson.id]: e.target.value });
                  }}
                  placeholder="Take notes for this topic..."
                  rows={5}
                />
                <Button
                  size="sm"
                  className="mt-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                  onClick={() => toast.success('Notes saved locally!')}
                >
                  Save Notes
                </Button>
              </div>
            </TabsContent>
            <TabsContent value="resources" className="mt-4">
              {materials.length === 0 ? (
                <p className="text-sm text-muted-foreground">No resources uploaded for this course yet.</p>
              ) : (
                <div className="space-y-3">
                  {materials.map((mat) => (
                    <div key={mat.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{mat.title}</p>
                          <p className="text-xs text-muted-foreground uppercase">{mat.type}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleDownloadMaterial(mat.id)}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="border-t p-3 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={lessons.length === 0 || currentIndex <= 0}
            onClick={() => setActiveLessonId(lessons[currentIndex - 1].id)}
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Previous
          </Button>
          <Button
            size="sm"
            className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
            disabled={lessons.length === 0 || currentIndex >= lessons.length - 1}
            onClick={() => setActiveLessonId(lessons[currentIndex + 1].id)}
          >
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
