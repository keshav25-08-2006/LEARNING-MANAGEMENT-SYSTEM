'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAdminArchive, permanentlyDeleteArchivedRecord, restoreArchivedRecord } from '@/lib/api-service';
import { ArchivedRecord, ArchivedRecordType } from '@/types';
import { Archive, BookOpen, GraduationCap, Loader2, RotateCcw, Trash2, Users } from 'lucide-react';

const sections: {
  type: ArchivedRecordType;
  title: string;
  description: string;
  icon: typeof Users;
  records: (archive: Awaited<ReturnType<typeof getAdminArchive>>) => ArchivedRecord[];
}[] = [
  {
    type: 'teacher',
    title: 'Teachers',
    description: 'Archived teacher accounts.',
    icon: Users,
    records: (archive) => archive.teachers,
  },
  {
    type: 'student',
    title: 'Students',
    description: 'Archived student accounts.',
    icon: GraduationCap,
    records: (archive) => archive.students,
  },
  {
    type: 'course',
    title: 'Courses',
    description: 'Archived courses and their retained student history.',
    icon: BookOpen,
    records: (archive) => archive.courses,
  },
];

export default function AdminArchivePage() {
  const qc = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-archive'],
    queryFn: getAdminArchive,
  });

  const deleteMutation = useMutation({
    mutationFn: ({ type, id }: { type: ArchivedRecordType; id: string }) =>
      permanentlyDeleteArchivedRecord(type, id),
    onSuccess: (_data, variables) => {
      toast.success(`${variables.type[0].toUpperCase()}${variables.type.slice(1)} permanently deleted`);
      qc.invalidateQueries({ queryKey: ['admin-archive'] });
      qc.invalidateQueries({ queryKey: ['teachers'] });
      qc.invalidateQueries({ queryKey: ['students'] });
      qc.invalidateQueries({ queryKey: ['courses'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to permanently delete record')),
  });

  const restoreMutation = useMutation({
    mutationFn: ({ type, id }: { type: ArchivedRecordType; id: string }) =>
      restoreArchivedRecord(type, id),
    onSuccess: (_data, variables) => {
      const label = variables.type === 'course' ? 'Course restored as draft' : `${variables.type} restored as inactive`;
      toast.success(label);
      qc.invalidateQueries({ queryKey: ['admin-archive'] });
      qc.invalidateQueries({ queryKey: ['teachers'] });
      qc.invalidateQueries({ queryKey: ['students'] });
      qc.invalidateQueries({ queryKey: ['courses'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to restore record')),
  });

  return (
    <div>
      <PageHeader
        title="Archive"
        description="Review archived teachers, students, and courses. Restored accounts remain inactive and restored courses return as drafts."
      />

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm">
            <Archive className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            <p className="text-muted-foreground">
              Permanently deleting a course also deletes its content and enrollment history. Archived
              accounts referenced by attendance records cannot be permanently deleted while those
              records reference the account.
            </p>
          </div>
          {sections.map((section) => {
            const Icon = section.icon;
            const records = data ? section.records(data) : [];
            return (
              <Card key={section.type}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Icon className="h-5 w-5 text-violet-500" />
                    {section.title}
                    <Badge variant="secondary">{records.length}</Badge>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{section.description}</p>
                </CardHeader>
                <CardContent>
                  {records.length === 0 ? (
                    <p className="py-3 text-sm text-muted-foreground">No archived {section.title.toLowerCase()}.</p>
                  ) : (
                    <div className="divide-y">
                      {records.map((record) => (
                        <div key={record.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{record.name}</p>
                            <p className="truncate text-sm text-muted-foreground">{record.detail}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Archived {new Date(record.archivedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex shrink-0 gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={deleteMutation.isPending || restoreMutation.isPending}
                              onClick={() => restoreMutation.mutate({ type: section.type, id: record.id })}
                            >
                              {restoreMutation.isPending && restoreMutation.variables?.id === record.id ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              ) : (
                                <RotateCcw className="mr-2 h-4 w-4" />
                              )}
                              Restore
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={deleteMutation.isPending || restoreMutation.isPending}
                              onClick={() => {
                                if (confirm(`Permanently delete "${record.name}"? This cannot be undone.`)) {
                                  deleteMutation.mutate({ type: section.type, id: record.id });
                                }
                              }}
                            >
                              {deleteMutation.isPending && deleteMutation.variables?.id === record.id ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="mr-2 h-4 w-4" />
                              )}
                              Permanently Delete
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
