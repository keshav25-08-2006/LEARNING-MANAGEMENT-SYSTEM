'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { getStudentById, updateStudent, deleteStudent } from '@/lib/api-service';
import { DEPARTMENTS, BATCHES } from '@/constants/navigation';
import { Loader2, Trash2 } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().optional(),
  enrollmentNo: z.string().optional(),
  batch: z.string().optional(),
  semester: z.number().int().min(1).max(8).optional(),
  department: z.string().optional(),
  isActive: z.boolean(),
});

type EditStudentForm = z.infer<typeof schema>;

export default function EditStudentPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const params = useParams() as { id?: string };
  const id = params?.id || '';

  const { data: student, isLoading, isError, refetch } = useQuery({
    queryKey: ['student', id],
    queryFn: () => getStudentById(id),
    enabled: Boolean(id),
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditStudentForm>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '', enrollmentNo: '', batch: '', semester: 1, department: '', isActive: true },
  });

  useEffect(() => {
    if (!student) return;
    reset({
      name: student.name,
      phone: student.phone || '',
      enrollmentNo: student.enrollmentNo || '',
      batch: student.batch || '',
      semester: student.semester || 1,
      department: student.department || '',
      isActive: student.isActive,
    });
  }, [student, reset]);

  const mutation = useMutation({
    mutationFn: (data: EditStudentForm) => updateStudent(id, data),
    onSuccess: () => {
      toast.success('Student updated');
      qc.invalidateQueries({ queryKey: ['students'] });
      qc.invalidateQueries({ queryKey: ['student', id] });
      router.push('/admin/students');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update student')),
  });

  const archiveMutation = useMutation({
    mutationFn: () => deleteStudent(id),
    onSuccess: () => {
      toast.success('Student archived');
      qc.invalidateQueries({ queryKey: ['students'] });
      qc.removeQueries({ queryKey: ['student', id] });
      router.push('/admin/students');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to archive student')),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
      </div>
    );
  }

  if (isError || !student) {
    return (
      <div>
        <PageHeader title="Edit Student" description="Update student information" />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Edit Student" description={`Update account for ${student.email}`} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="max-w-2xl">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input {...register('name')} />
                  {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Email (read-only)</Label>
                  <Input value={student.email} disabled className="opacity-60" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input {...register('phone')} />
                </div>
                <div className="space-y-2">
                  <Label>Enrollment No</Label>
                  <Input {...register('enrollmentNo')} />
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Semester</Label>
                  <Input {...register('semester', { valueAsNumber: true })} type="number" min={1} max={8} />
                  {errors.semester && <p className="text-xs text-destructive">{errors.semester.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Batch</Label>
                  <Controller
                    control={control}
                    name="batch"
                    render={({ field }) => (
                      <Select value={field.value || ''} onValueChange={(v) => field.onChange(v as string)}>
                        <SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger>
                        <SelectContent>
                          {BATCHES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                          {field.value && !BATCHES.includes(field.value as (typeof BATCHES)[number]) && (
                            <SelectItem value={field.value}>{field.value}</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Controller
                    control={control}
                    name="department"
                    render={({ field }) => (
                      <Select value={field.value || ''} onValueChange={(v) => field.onChange(v as string)}>
                        <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                        <SelectContent>
                          {DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                          {field.value && !DEPARTMENTS.includes(field.value as (typeof DEPARTMENTS)[number]) && (
                            <SelectItem value={field.value}>{field.value}</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <Label>Active Account</Label>
                  <p className="text-xs text-muted-foreground">Inactive students cannot log in.</p>
                </div>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button type="submit" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" disabled={mutation.isPending || archiveMutation.isPending}>
                  {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Update Student
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                <Button
                  type="button"
                  variant="destructive"
                  className="ml-auto"
                  disabled={mutation.isPending || archiveMutation.isPending}
                  onClick={() => {
                    if (confirm(`Archive ${student.name}? They will be hidden from the student list, but their records will be preserved.`)) {
                      archiveMutation.mutate();
                    }
                  }}
                >
                  {archiveMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-2" />
                  )}
                  Delete Student
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
