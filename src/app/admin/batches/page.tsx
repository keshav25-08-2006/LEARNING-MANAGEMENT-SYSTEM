'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getBatches } from '@/lib/mock-api';
import { Plus, Users, BookOpen, Calendar } from 'lucide-react';

const statusColors = { active: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', upcoming: 'bg-amber-500/10 text-amber-600 border-amber-500/20', completed: 'bg-gray-500/10 text-gray-500 border-gray-500/20' };

export default function BatchesPage() {
  const { data: batches = [] } = useQuery({ queryKey: ['batches'], queryFn: getBatches });

  return (
    <div>
      <PageHeader title="Batches" description="Manage academic batches" actions={<Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2"><Plus className="h-4 w-4" /> Create Batch</Button>} />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {batches.map((batch, i) => (
          <motion.div key={batch.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="hover:shadow-lg hover:shadow-violet-500/5 transition-all hover:border-violet-500/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{batch.name}</CardTitle>
                  <Badge variant="outline" className={statusColors[batch.status]}>{batch.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{batch.description}</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-2"><Users className="h-4 w-4 text-violet-500" /><div><p className="text-lg font-bold">{batch.studentCount}</p><p className="text-xs text-muted-foreground">Students</p></div></div>
                  <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-indigo-500" /><div><p className="text-lg font-bold">{batch.courseIds.length}</p><p className="text-xs text-muted-foreground">Courses</p></div></div>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{batch.startDate} → {batch.endDate}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
