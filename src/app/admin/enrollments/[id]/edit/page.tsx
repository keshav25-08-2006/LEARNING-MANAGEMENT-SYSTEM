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
import { getEnrollmentById, updateEnrollment } from '@/lib/api-service';
import { EnrollmentStatus } from '@/types';
import { Loader2 } from 'lucide-react';

const schema = z.object({
  status: z.enum(['active', 'completed', 'dropped', 'suspended']),
  completionRate: z.number().min(0).max(100),
});

type EditEnrollmentForm = z.infer<typeof schema>;

export default function EditEnrollmentPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const params = useParams() as { id?: string };
  const id = params?.id || '';

  const { data: enrollment, isLoading, isError, refetch } = useQuery({
    queryKey: ['enrollment', id],
    queryFn: () => getEnrollmentById(id),
    enabled: Boolean(id),
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditEnrollmentForm>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'active', completionRate: 0 },
  });

  useEffect(() => {
    if (!enrollment) return;
    reset({
      status: enrollment.status,
      completionRate: enrollment.completionRate,
    });
  }, [enrollment, reset]);

  const mutation = useMutation({
    mutationFn: (data: EditEnrollmentForm) =>
      updateEnrollment(id, { status: data.status as EnrollmentStatus, completionRate: data.completionRate }),
    onSuccess: () => {
      toast.success('Enrollment updated');
      qc.invalidateQueries({ queryKey: ['enrollments'] });
      qc.invalidateQueries({ queryKey: ['enrollment', id] });
      router.push('/admin/enrollments');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update enrollment')),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
      </div>
    );
  }

  if (isError || !enrollment) {
    return (
      <div>
        <PageHeader title="Edit Enrollment" description="Update enrollment details" />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Edit Enrollment"
        description={`${enrollment.studentName} — ${enrollment.courseName}`}
      />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="max-w-2xl">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
              <div className="space-y-2">
                <Label>Status</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={(v) => field.onChange(v as EnrollmentStatus)}>
                      <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="dropped">Dropped</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.status && <p className="text-xs text-destructive">{errors.status.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Completion Rate (%)</Label>
                <Input {...register('completionRate', { valueAsNumber: true })} type="number" min={0} max={100} />
                {errors.completionRate && <p className="text-xs text-destructive">{errors.completionRate.message}</p>}
              </div>
              <div className="flex gap-3">
                <Button type="submit" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" disabled={mutation.isPending}>
                  {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Update Enrollment
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
