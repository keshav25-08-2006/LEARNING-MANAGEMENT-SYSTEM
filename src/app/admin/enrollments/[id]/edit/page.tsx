"use client";

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getEnrollmentById, updateEnrollment } from '@/lib/mock-api';
import { Loader2 } from 'lucide-react';

export default function EditEnrollmentPage() {
  const router = useRouter();
  const params = useParams() as { id?: string };
  const id = params?.id || '';

  const { register, handleSubmit, setValue } = useForm<{ status: string; completionRate: number }>();

  useEffect(() => {
    if (!id) return;
    getEnrollmentById(id).then((e) => {
      setValue('status', e.status);
      setValue('completionRate', e.completionRate);
    }).catch(() => toast.error('Failed to load enrollment'));
  }, [id, setValue]);

  const mutation = useMutation({ mutationFn: (data: { status: string; completionRate: number }) => updateEnrollment(id, data as any), onSuccess: () => { toast.success('Enrollment updated'); router.push('/admin/enrollments'); } });

  return (
    <div>
      <PageHeader title="Edit Enrollment" description="Update enrollment details" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="max-w-2xl">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select onValueChange={(v) => setValue('status', v)}>
                  <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">active</SelectItem>
                    <SelectItem value="completed">completed</SelectItem>
                    <SelectItem value="dropped">dropped</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Completion Rate (%)</Label>
                <Input {...register('completionRate', { valueAsNumber: true })} type="number" min={0} max={100} />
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
