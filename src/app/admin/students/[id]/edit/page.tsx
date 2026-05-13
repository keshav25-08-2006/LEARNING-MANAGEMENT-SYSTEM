"use client";

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getStudentById, updateStudent } from '@/lib/mock-api';
import { DEPARTMENTS, BATCHES } from '@/constants/navigation';
import { mockTeachers } from '@/lib/mock-data';
import { Loader2 } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2), email: z.string().email(), password: z.string().optional(),
  phone: z.string().min(10), enrollmentNo: z.string().min(3), batch: z.string().min(1),
  semester: z.coerce.number().min(1).max(8), department: z.string().min(1), assignedTeacherId: z.string().min(1),
});

export default function EditStudentPage() {
  const router = useRouter();
  const params = useParams() as { id?: string };
  const id = params?.id || '';

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!id) return;
    getStudentById(id).then((s) => {
      setValue('name', s.name);
      setValue('email', s.email);
      setValue('phone', s.phone || '');
      setValue('enrollmentNo', s.enrollmentNo);
      setValue('batch', s.batch);
      setValue('semester', s.semester);
      setValue('department', s.department);
      setValue('assignedTeacherId', s.assignedTeacherId);
    }).catch(() => toast.error('Failed to load student'));
  }, [id, setValue]);

  const mutation = useMutation({ mutationFn: (data: z.infer<typeof schema>) => updateStudent(id, data as any), onSuccess: () => { toast.success('Student updated'); router.push('/admin/students'); } });

  return (
    <div>
      <PageHeader title="Edit Student" description="Update student information" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="max-w-2xl">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit((d) => mutation.mutate(d as any))} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Full Name</Label><Input {...register('name')} />{errors.name && <p className="text-xs text-destructive">{errors.name.message as string}</p>}</div>
                <div className="space-y-2"><Label>Email</Label><Input {...register('email')} type="email" />{errors.email && <p className="text-xs text-destructive">{errors.email.message as string}</p>}</div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Password (leave blank to keep current)</Label><Input {...register('password')} type="password" />{errors.password && <p className="text-xs text-destructive">{errors.password.message as string}</p>}</div>
                <div className="space-y-2"><Label>Phone</Label><Input {...register('phone')} />{errors.phone && <p className="text-xs text-destructive">{errors.phone.message as string}</p>}</div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Enrollment No</Label><Input {...register('enrollmentNo')} />{errors.enrollmentNo && <p className="text-xs text-destructive">{errors.enrollmentNo.message as string}</p>}</div>
                <div className="space-y-2"><Label>Semester</Label><Input {...register('semester')} type="number" min={1} max={8} /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Batch</Label><Select onValueChange={(v) => setValue('batch', v as string)}><SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger><SelectContent>{BATCHES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-2"><Label>Department</Label><Select onValueChange={(v) => setValue('department', v as string)}><SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger><SelectContent>{DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select></div>
              </div>
              <div className="space-y-2">
                <Label>Assign Teacher</Label>
                <Select onValueChange={(v) => setValue('assignedTeacherId', v as string)}>
                  <SelectTrigger><SelectValue placeholder="Select teacher" /></SelectTrigger>
                  <SelectContent>{mockTeachers.filter(t => t.isActive).map((t) => <SelectItem key={t.id} value={t.id}>{t.name} — {t.department}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="flex gap-3">
                <Button type="submit" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" disabled={mutation.isPending}>
                  {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Update Student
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
