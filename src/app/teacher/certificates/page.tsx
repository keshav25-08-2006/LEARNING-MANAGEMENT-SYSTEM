'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getCertificates } from '@/lib/mock-api';
import { Award, Download, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function TeacherCertificatesPage() {
  const { data } = useQuery({ queryKey: ['certificates'], queryFn: () => getCertificates({ page: 1, pageSize: 20 }) });

  return (
    <div>
      <PageHeader title="Certificates" description="Generate and manage certificates">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => toast.success('Certificate generated!')}>
          <Plus className="h-4 w-4 mr-2" /> Generate Certificate
        </Button>
      </PageHeader>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.data.map((cert, i) => (
          <motion.div key={cert.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="hover:shadow-lg transition-all">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-4">
                  <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-500/10 to-amber-500/10 flex items-center justify-center">
                    <Award className="h-8 w-8 text-violet-600" />
                  </div>
                </div>
                <div className="text-center mb-4">
                  <p className="font-semibold">{cert.studentName}</p>
                  <p className="text-sm text-muted-foreground">{cert.courseName}</p>
                  <Badge variant="outline" className="mt-2 border-violet-500/30 text-violet-600">Grade: {cert.grade}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                  <span>{cert.certificateNo}</span>
                  <span>{cert.issuedDate}</span>
                </div>
                <Button variant="outline" className="w-full" size="sm">
                  <Download className="h-3 w-3 mr-2" /> Download
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
