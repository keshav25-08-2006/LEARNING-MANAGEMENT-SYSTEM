'use client';

import { useState, use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { getCourseById } from '@/lib/mock-api';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import {
  PlayCircle, FileText, BookOpen, ChevronLeft, ChevronRight, Download,
  Menu, X, CheckCircle2, Circle, StickyNote, FolderOpen
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Lesson } from '@/types';

export default function CoursePlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeLesson, setActiveLesson] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set(['l1', 'l2']));
  const [notes, setNotes] = useState('');

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: () => getCourseById(id),
  });

  if (isLoading || !course) {
    return <div className="flex items-center justify-center h-[60vh]"><div className="animate-spin h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full" /></div>;
  }

  const currentLesson = course.lessons.find((l) => l.id === (activeLesson || course.lessons[0]?.id)) || course.lessons[0];
  const completionPercent = Math.round((completedLessons.size / course.lessons.length) * 100);

  // Group lessons by section
  const sections = course.lessons.reduce((acc, lesson) => {
    if (!acc[lesson.sectionTitle]) acc[lesson.sectionTitle] = [];
    acc[lesson.sectionTitle].push(lesson);
    return acc;
  }, {} as Record<string, Lesson[]>);

  const toggleComplete = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const next = new Set(prev);
      next.has(lessonId) ? next.delete(lessonId) : next.add(lessonId);
      return next;
    });
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] -m-4 lg:-m-6">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 360, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-r bg-card flex flex-col overflow-hidden shrink-0"
          >
            {/* Sidebar Header */}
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

            {/* Curriculum */}
            <ScrollArea className="flex-1">
              <div className="p-2">
                {Object.entries(sections).map(([sectionTitle, lessons]) => (
                  <div key={sectionTitle} className="mb-2">
                    <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <FolderOpen className="h-3 w-3" />
                      {sectionTitle}
                    </div>
                    {lessons.map((lesson) => {
                      const isActive = currentLesson?.id === lesson.id;
                      const isComplete = completedLessons.has(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => setActiveLesson(lesson.id)}
                          className={cn(
                            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm transition-colors',
                            isActive ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400' : 'hover:bg-muted/50'
                          )}
                        >
                          {isComplete ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          ) : (
                            <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className={cn('text-sm truncate', isActive && 'font-medium')}>{lesson.title}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {lesson.type === 'video' ? <PlayCircle className="h-3 w-3" /> : lesson.type === 'pdf' ? <FileText className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
                              <span className="text-xs text-muted-foreground">{lesson.duration}</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toggle sidebar on mobile */}
        {!sidebarOpen && (
          <Button variant="ghost" size="icon" className="absolute top-20 left-2 z-10 h-8 w-8" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-4 w-4" />
          </Button>
        )}

        {/* Video Area */}
        <div className="bg-black aspect-video max-h-[60vh] w-full flex items-center justify-center relative">
          {currentLesson?.type === 'video' ? (
            <div className="text-center text-white">
              <PlayCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">{currentLesson.title}</p>
              <p className="text-sm opacity-50 mt-1">Video player placeholder</p>
            </div>
          ) : currentLesson?.type === 'pdf' ? (
            <div className="text-center text-white">
              <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">{currentLesson.title}</p>
              <Button variant="outline" className="mt-4 text-white border-white/20"><Download className="h-4 w-4 mr-2" /> Download PDF</Button>
            </div>
          ) : (
            <div className="text-center text-white">
              <BookOpen className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">{currentLesson?.title}</p>
            </div>
          )}
        </div>

        {/* Below Video */}
        <div className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">{currentLesson?.title}</h2>
              <p className="text-sm text-muted-foreground">{currentLesson?.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                checked={completedLessons.has(currentLesson?.id || '')}
                onCheckedChange={() => currentLesson && toggleComplete(currentLesson.id)}
              />
              <span className="text-sm">Mark complete</span>
            </div>
          </div>

          <Separator className="mb-4" />

          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
              <TabsTrigger value="resources">Resources</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-4">
              <p className="text-sm text-muted-foreground">{currentLesson?.description}</p>
              <div className="mt-4 flex items-center gap-4 text-sm">
                <Badge variant="secondary">{currentLesson?.type}</Badge>
                <span className="text-muted-foreground">{currentLesson?.duration}</span>
              </div>
            </TabsContent>
            <TabsContent value="notes" className="mt-4">
              <div className="flex items-center gap-2 mb-3">
                <StickyNote className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Your Notes</span>
              </div>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Take notes for this lesson..." rows={6} />
              <Button size="sm" className="mt-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white">Save Notes</Button>
            </TabsContent>
            <TabsContent value="resources" className="mt-4">
              <div className="space-y-3">
                {['Lesson Slides.pdf', 'Code Examples.zip', 'Reference Guide.pdf'].map((file) => (
                  <div key={file} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{file}</span>
                    </div>
                    <Button variant="ghost" size="sm"><Download className="h-3 w-3" /></Button>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Navigation */}
        <div className="border-t p-3 flex items-center justify-between">
          <Button variant="outline" size="sm" disabled={course.lessons.indexOf(currentLesson!) === 0}
            onClick={() => { const i = course.lessons.indexOf(currentLesson!); if (i > 0) setActiveLesson(course.lessons[i - 1].id); }}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Previous
          </Button>
          <Button size="sm" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
            disabled={course.lessons.indexOf(currentLesson!) === course.lessons.length - 1}
            onClick={() => { const i = course.lessons.indexOf(currentLesson!); if (i < course.lessons.length - 1) setActiveLesson(course.lessons[i + 1].id); }}>
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
