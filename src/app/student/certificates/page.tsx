'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getCertificates, downloadCertificate } from '@/lib/api-service';
import { useAuthStore } from '@/store/auth-store';
import { Certificate } from '@/types';
import { Award, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

function openPrintableCertificate(cert: Certificate) {
  const win = window.open('', '_blank', 'width=800,height=600');
  if (!win) {
    toast.error('Please allow pop-ups to download the certificate');
    return;
  }
  win.document.write(`
    <!doctype html>
    <html><head><title>Certificate - ${cert.certificateNo}</title>
    <style>
      body{font-family:Georgia,serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f8fafc}
      .cert{border:8px double #6d28d9;padding:48px 64px;text-align:center;background:#fff;max-width:680px;width:90%}
      h1{color:#4c1d95;letter-spacing:2px;font-size:28px;margin-bottom:8px}
      .name{font-size:32px;font-weight:bold;margin:20px 0;color:#111827}
      .course{font-size:20px;color:#374151;margin:8px 0 24px}
      .meta{font-family:system-ui,sans-serif;font-size:13px;color:#6b7280;display:flex;justify-content:space-between;margin-top:32px}
    </style></head>
    <body><div class="cert">
      <h1>CERTIFICATE OF COMPLETION</h1>
      <p>This is to certify that</p>
      <div class="name">${cert.studentName || 'Student'}</div>
      <p>has successfully completed</p>
      <div class="course">${cert.courseName || 'Course'}</div>
      <p>Grade: <strong>${cert.grade}</strong></p>
      <div class="meta"><span>Certificate No: ${cert.certificateNo}</span><span>Issued: ${cert.issuedDate}</span></div>
    </div><script>window.print();</script></body></html>
  `);
  win.document.close();
}

export default function StudentCertificatesPage() {
  const { user } = useAuthStore();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['student-certificates', user?.studentProfileId],
    queryFn: () => getCertificates({ page: 1, pageSize: 50, studentId: user?.studentProfileId }),
  });

  const handleDownload = async (cert: Certificate) => {
    try {
      const full = await downloadCertificate(cert.id);
      openPrintableCertificate(full);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to download certificate'));
    }
  };

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Certificates" description="Your earned certificates" />
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <PageHeader title="Certificates" description="Your earned certificates" />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Certificates" description="Your earned certificates" />

      {data?.data && data.data.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.map((cert, i) => (
            <motion.div key={cert.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="hover:shadow-lg transition-all overflow-hidden">
                <div className="h-48 bg-gradient-to-br from-violet-600/10 via-indigo-500/10 to-amber-500/10 relative flex items-center justify-center">
                  <div className="absolute inset-0 border-8 border-dashed border-violet-500/10 m-3 rounded-lg" />
                  <div className="text-center z-10 px-4">
                    <Award className="h-12 w-12 text-violet-600 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-violet-600 uppercase tracking-widest">
                      Certificate of Completion
                    </p>
                    <p className="text-sm font-bold mt-1">{cert.studentName || user?.name}</p>
                  </div>
                </div>
                <CardContent className="pt-4">
                  <h3 className="font-semibold text-sm">{cert.courseName}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="border-violet-500/30 text-violet-600">
                      Grade: {cert.grade}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{cert.certificateNo}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Issued: {cert.issuedDate}</p>
                  <Button variant="outline" className="w-full mt-4" size="sm" onClick={() => handleDownload(cert)}>
                    <Download className="h-3 w-3 mr-2" /> Download / Print
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card className="max-w-md mx-auto text-center">
            <CardContent className="pt-12 pb-12">
              <Award className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No certificates yet</h3>
              <p className="text-sm text-muted-foreground">Complete your courses to earn certificates.</p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
