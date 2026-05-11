'use client';

import { useRouter } from 'next/navigation';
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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createTeacher } from '@/lib/mock-api';
import { DEPARTMENTS } from '@/constants/navigation';
import { Loader2 } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Min 6 characters'),
  phone: z.string().min(10, 'Valid phone required'),
  department: z.string().min(1, 'Select department'),
  specialization: z.string().min(2, 'Specialization required'),
  bio: z.string().optional(),
});

export default function CreateTeacherPage() {
  const router = useRouter();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: createTeacher,
    onSuccess: () => { toast.success('Teacher created successfully!'); router.push('/admin/teachers'); },
    onError: () => toast.error('Failed to create teacher'),
  });

  return (
    <div>
      <PageHeader title="Create Teacher" description="Add a new teacher account" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="max-w-2xl">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit((data) => mutation.mutate(data as Parameters<typeof createTeacher>[0]))} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input {...register('name')} placeholder="Dr. John Doe" />
                  {errors.name && <p className="text-xs text-destructive">{errors.name.message as string}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input {...register('email')} type="email" placeholder="john@lms.com" />
                  {errors.email && <p className="text-xs text-destructive">{errors.email.message as string}</p>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input {...register('password')} type="password" placeholder="••••••••" />
                  {errors.password && <p className="text-xs text-destructive">{errors.password.message as string}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input {...register('phone')} placeholder="9876543210" />
                  {errors.phone && <p className="text-xs text-destructive">{errors.phone.message as string}</p>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select onValueChange={(v) => setValue('department', v as string)}>
                    <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                    <SelectContent>{DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                  </Select>
                  {errors.department && <p className="text-xs text-destructive">{errors.department.message as string}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Specialization</Label>
                  <Input {...register('specialization')} placeholder="e.g. Web Development" />
                  {errors.specialization && <p className="text-xs text-destructive">{errors.specialization.message as string}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Bio (optional)</Label>
                <Textarea {...register('bio')} placeholder="Brief bio..." rows={3} />
              </div>
              <div className="flex gap-3">
                <Button type="submit" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" disabled={mutation.isPending}>
                  {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Create Teacher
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
