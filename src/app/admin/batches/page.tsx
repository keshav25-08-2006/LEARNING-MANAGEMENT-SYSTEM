'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getBatches, createBatch, updateBatch, deleteBatch } from '@/lib/api-service';
import { Batch, BatchStatus } from '@/types';
import { Plus, Users, BookOpen, Calendar, Trash2, Loader2, Edit } from 'lucide-react';

const statusColors: Record<BatchStatus, string> = {
  active: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  upcoming: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  completed: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
};

export default function BatchesPage() {
  const [open, setOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<BatchStatus>('upcoming');
  const qc = useQueryClient();

  const { data: batches = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['batches'],
    queryFn: getBatches,
  });

  const createMutation = useMutation({
    mutationFn: () => createBatch({ name, description, startDate, endDate, status }),
    onSuccess: () => {
      toast.success('Batch created');
      qc.invalidateQueries({ queryKey: ['batches'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setOpen(false);
      setName('');
      setDescription('');
      setStartDate('');
      setEndDate('');
      setStatus('upcoming');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to create batch')),
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!editingBatch) throw new Error('Select a batch to edit');
      return updateBatch(editingBatch.id, {
        name,
        description,
        startDate: startDate || null,
        endDate: endDate || null,
        status,
      });
    },
    onSuccess: () => {
      toast.success('Batch updated');
      qc.invalidateQueries({ queryKey: ['batches'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setOpen(false);
      setEditingBatch(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update batch')),
  });

  const openCreateDialog = () => {
    setEditingBatch(null);
    setName('');
    setDescription('');
    setStartDate('');
    setEndDate('');
    setStatus('upcoming');
    setOpen(true);
  };

  const openEditDialog = (batch: Batch) => {
    setEditingBatch(batch);
    setName(batch.name);
    setDescription(batch.description);
    setStartDate(batch.startDate);
    setEndDate(batch.endDate);
    setStatus(batch.status);
    setOpen(true);
  };

  const delMutation = useMutation({
    mutationFn: deleteBatch,
    onSuccess: () => {
      toast.success('Batch deleted');
      qc.invalidateQueries({ queryKey: ['batches'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to delete batch')),
  });

  return (
    <div>
      <PageHeader
        title="Batches"
        description="Manage academic batches"
        actions={
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2" onClick={openCreateDialog}>
            <Plus className="h-4 w-4" /> Create Batch
          </Button>
        }
      />

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.map((batch, i) => (
            <motion.div key={batch.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="hover:shadow-lg hover:shadow-violet-500/5 transition-all hover:border-violet-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg">{batch.name}</CardTitle>
                    <div className="flex items-center gap-1">
                      <Badge variant="outline" className={statusColors[batch.status] || statusColors.upcoming}>
                        {batch.status}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label={`Edit batch ${batch.name}`}
                        onClick={() => openEditDialog(batch)}
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => {
                          if (confirm(`Delete batch "${batch.name}"?`)) delMutation.mutate(batch.id);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{batch.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-violet-500" />
                      <div>
                        <p className="text-lg font-bold">{batch.studentCount}</p>
                        <p className="text-xs text-muted-foreground">Students</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-indigo-500" />
                      <div>
                        <p className="text-lg font-bold">{batch.coursesCount}</p>
                        <p className="text-xs text-muted-foreground">Courses</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{batch.startDate || 'TBD'} → {batch.endDate || 'TBD'}</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {batches.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-12">No batches created yet.</p>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingBatch ? 'Edit Batch' : 'Create Batch'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Batch Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Batch 2025-A" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Cohort details..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as BatchStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!name.trim() || createMutation.isPending || updateMutation.isPending}
              onClick={() => editingBatch ? updateMutation.mutate() : createMutation.mutate()}
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editingBatch ? 'Save Changes' : 'Create Batch'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
