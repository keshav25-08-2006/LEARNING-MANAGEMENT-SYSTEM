'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getAssignments, submitAssignment } from '@/lib/api-service';
import { Assignment } from '@/types';
import { FileText, Calendar, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function StudentAssignmentsPage() {
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [content, setContent] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const qc = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['student-assignments'],
    queryFn: () => getAssignments({ page: 1, pageSize: 50 }),
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      submitAssignment(selectedAssignment!.id, {
        ...(content.trim() ? { content: content.trim() } : {}),
        ...(fileUrl.trim() ? { fileUrl: fileUrl.trim() } : {}),
      }),
    onSuccess: () => {
      toast.success('Assignment submitted successfully!');
      qc.invalidateQueries({ queryKey: ['student-assignments'] });
      qc.invalidateQueries({ queryKey: ['student-stats'] });
      setSelectedAssignment(null);
      setContent('');
      setFileUrl('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to submit assignment')),
  });

  const assignments = data?.data || [];

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Assignments" description="View and submit your assignments" />
        <div className="flex items-center justify-center h-40">
          <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <PageHeader title="Assignments" description="View and submit your assignments" />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Assignments" description="View and submit your assignments" />
      <div className="space-y-4">
        {assignments.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="hover:shadow-md transition-all">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5 text-violet-600" />
                    </div>
                    <div>
                      <h3 className="font-medium">{a.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{a.description}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span>{a.courseName}</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> Due: {a.dueDate || 'TBD'}
                        </span>
                        <span>Marks: {a.totalMarks}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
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
                    {a.status === 'published' && (
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                        onClick={() => setSelectedAssignment(a)}
                      >
                        <Upload className="h-3 w-3 mr-2" /> Submit
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        {assignments.length === 0 && (
          <p className="text-center text-muted-foreground py-8">No assignments found.</p>
        )}
      </div>

      <Dialog open={Boolean(selectedAssignment)} onOpenChange={(v) => !v && setSelectedAssignment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit — {selectedAssignment?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Submission Notes / Answer</Label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                placeholder="Write your solution or summary here..."
              />
            </div>
            <div className="space-y-2">
              <Label>Link / File URL (optional)</Label>
              <Input
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://github.com/you/project"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedAssignment(null)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={(!content.trim() && !fileUrl.trim()) || submitMutation.isPending}
              onClick={() => submitMutation.mutate()}
            >
              {submitMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Submit Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
