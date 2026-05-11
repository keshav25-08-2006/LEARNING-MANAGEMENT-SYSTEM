'use client';

import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { mockAssignments } from '@/lib/mock-data';
import { FileText, Calendar, Upload } from 'lucide-react';
import { toast } from 'sonner';

export default function StudentAssignmentsPage() {
  return (
    <div>
      <PageHeader title="Assignments" description="View and submit your assignments" />
      <div className="space-y-4">
        {mockAssignments.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card className="hover:shadow-md transition-all">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5 text-violet-600" />
                    </div>
                    <div>
                      <h3 className="font-medium">{a.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{a.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span>{a.courseName}</span>
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Due: {a.dueDate}</span>
                        <span>Marks: {a.totalMarks}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    <Badge variant="outline" className={a.status === 'active' ? 'border-emerald-500/30 text-emerald-500' : 'border-red-500/30 text-red-500'}>{a.status}</Badge>
                    {a.status === 'active' && (
                      <Button size="sm" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => toast.success('Assignment submitted!')}>
                        <Upload className="h-3 w-3 mr-2" /> Submit
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
