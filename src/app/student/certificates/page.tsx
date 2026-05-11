'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getCertificates } from '@/lib/mock-api';
import { Award, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function StudentCertificatesPage() {
  const { data } = useQuery({
    queryKey: ['student-certificates'],
    queryFn: () => getCertificates({ page: 1, pageSize: 20 }),
  });

  return (
    <div>
      <PageHeader title="Certificates" description="Your earned certificates" />

      {data?.data && data.data.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.map((cert, i) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-all overflow-hidden">
                {/* Certificate Preview */}
                <div className="h-48 bg-gradient-to-br from-violet-600/10 via-indigo-500/10 to-amber-500/10 relative flex items-center justify-center">
                  <div className="absolute inset-0 border-8 border-dashed border-violet-500/10 m-3 rounded-lg" />
                  <div className="text-center z-10">
                    <Award className="h-12 w-12 text-violet-600 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-violet-600 uppercase tracking-widest">
                      Certificate of Completion
                    </p>
                    <p className="text-sm font-bold mt-1">{cert.studentName}</p>
                  </div>
                </div>
                <CardContent className="pt-4">
                  <h3 className="font-semibold text-sm">{cert.courseName}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge
                      variant="outline"
                      className="border-violet-500/30 text-violet-600"
                    >
                      Grade: {cert.grade}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {cert.certificateNo}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Issued: {cert.issuedDate}
                  </p>
                  <Button
                    variant="outline"
                    className="w-full mt-4"
                    size="sm"
                    onClick={() => toast.success('Certificate downloaded!')}
                  >
                    <Download className="h-3 w-3 mr-2" /> Download Certificate
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Card className="max-w-md mx-auto text-center">
            <CardContent className="pt-12 pb-12">
              <Award className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No certificates yet</h3>
              <p className="text-sm text-muted-foreground">
                Complete your courses to earn certificates.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
