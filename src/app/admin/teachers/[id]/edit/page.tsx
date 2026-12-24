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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getTeacherById, updateTeacher, deleteTeacher } from '@/lib/api-service';
import { DEPARTMENTS } from '@/constants/navigation';
import { Loader2, Trash2 } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().optional(),
  department: z.string().optional(),
  specialization: z.string().optional(),
  bio: z.string().optional(),
  isActive: z.boolean(),
});

type EditTeacherForm = z.infer<typeof schema>;

export default function EditTeacherPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const params = useParams() as { id?: string };
  const id = params?.id || '';

  const { data: teacher, isLoading, isError, refetch } = useQuery({
    queryKey: ['teacher', id],
    queryFn: () => getTeacherById(id),
    enabled: Boolean(id),
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditTeacherForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      phone: '',
      department: '',
      specialization: '',
      bio: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (!teacher) return;
    reset({
      name: teacher.name,
      phone: teacher.phone || '',
      department: teacher.department || '',
      specialization: teacher.specialization || '',
      bio: teacher.bio || '',
      isActive: teacher.isActive,
    });
  }, [teacher, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: EditTeacherForm) => updateTeacher(id, data),
    onSuccess: () => {
      toast.success('Teacher updated');
      qc.invalidateQueries({ queryKey: ['teachers'] });
      qc.invalidateQueries({ queryKey: ['teacher', id] });
      router.push('/admin/teachers');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update teacher')),
  });

  const archiveMutation = useMutation({
    mutationFn: () => deleteTeacher(id),
    onSuccess: () => {
      toast.success('Teacher archived');
      qc.invalidateQueries({ queryKey: ['teachers'] });
      qc.removeQueries({ queryKey: ['teacher', id] });
      router.push('/admin/teachers');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to archive teacher')),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
      </div>
    );
  }

  if (isError || !teacher) {
    return (
      <div>
        <PageHeader title="Edit Teacher" description="Update teacher information" />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Edit Teacher" description={`Update account for ${teacher.email}`} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="max-w-2xl">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit((data) => updateMutation.mutate(data))} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input {...register('name')} />
                  {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Email (read-only)</Label>
                  <Input value={teacher.email} disabled className="opacity-60" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input {...register('phone')} />
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Controller
                    control={control}
                    name="department"
                    render={({ field }) => (
                      <Select value={field.value || ''} onValueChange={(value) => field.onChange(value as string)}>
                        <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                        <SelectContent>
                          {DEPARTMENTS.map((department) => (
                            <SelectItem key={department} value={department}>{department}</SelectItem>
                          ))}
                          {field.value && !DEPARTMENTS.includes(field.value as (typeof DEPARTMENTS)[number]) && (
                            <SelectItem value={field.value}>{field.value}</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Specialization</Label>
                <Input {...register('specialization')} />
              </div>
              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea {...register('bio')} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Account Status</Label>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Select
                      value={field.value ? 'active' : 'inactive'}
                      onValueChange={(value) => field.onChange(value === 'active')}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                  disabled={updateMutation.isPending || archiveMutation.isPending}
                >
                  {updateMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Save Changes
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  className="ml-auto"
                  disabled={updateMutation.isPending || archiveMutation.isPending}
                  onClick={() => {
                    if (confirm(`Archive ${teacher.name}? They will be hidden from the teacher list, but their records will be preserved.`)) {
                      archiveMutation.mutate();
                    }
                  }}
                >
                  {archiveMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-2" />
                  )}
                  Delete Teacher
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
