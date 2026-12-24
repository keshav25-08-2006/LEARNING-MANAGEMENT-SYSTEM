'use client';

import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { getApiErrorMessage } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createStudent } from '@/lib/api-service';
import { DEPARTMENTS, BATCHES } from '@/constants/navigation';
import { Loader2 } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
  enrollmentNo: z.string().optional(),
  batch: z.string().optional(),
  semester: z.number().int().min(1).max(8).optional(),
  department: z.string().optional(),
});

type CreateStudentForm = z.infer<typeof schema>;

export default function AdminCreateStudentPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateStudentForm>({
    resolver: zodResolver(schema),
    defaultValues: { semester: 1 },
  });

  const mutation = useMutation({
    mutationFn: (data: CreateStudentForm) => createStudent(data),
    onSuccess: () => {
      toast.success('Student created successfully!');
      qc.invalidateQueries({ queryKey: ['students'] });
      router.push('/admin/students');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to create student')),
  });

  return (
    <div>
      <PageHeader title="Create Student" description="Register a new student account" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="max-w-2xl">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input {...register('name')} placeholder="Rahul Kumar" />
                  {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input {...register('email')} type="email" placeholder="student@lms.com" />
                  {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input {...register('password')} type="password" placeholder="••••••••" />
                  {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input {...register('phone')} placeholder="9876543210" />
                  {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Enrollment No</Label>
                  <Input {...register('enrollmentNo')} placeholder="STU-2025-001" />
                  {errors.enrollmentNo && <p className="text-xs text-destructive">{errors.enrollmentNo.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Semester</Label>
                  <Input {...register('semester', { valueAsNumber: true })} type="number" min={1} max={8} />
                  {errors.semester && <p className="text-xs text-destructive">{errors.semester.message}</p>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Batch</Label>
                  <Controller
                    control={control}
                    name="batch"
                    render={({ field }) => (
                      <Select value={field.value || ''} onValueChange={(v) => field.onChange(v as string)}>
                        <SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger>
                        <SelectContent>{BATCHES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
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
                        <SelectContent>{DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Button type="submit" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" disabled={mutation.isPending}>
                  {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Create Student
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
