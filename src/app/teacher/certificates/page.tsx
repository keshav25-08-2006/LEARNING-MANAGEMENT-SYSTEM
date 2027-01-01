'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCertificates, createCertificate, deleteCertificate, getCourses, getCourseEnrollments, downloadCertificate } from '@/lib/api-service';
import { Certificate } from '@/types';
import { Award, Download, Plus, Loader2, Search, Trash2 } from 'lucide-react';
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

export default function TeacherCertificatesPage() {
  const [open, setOpen] = useState(false);
  const [enrollmentId, setEnrollmentId] = useState('');
  const [grade, setGrade] = useState('A');
  const [studentSearch, setStudentSearch] = useState('');
  const qc = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => getCertificates({ page: 1, pageSize: 50 }),
  });

  const { data: enrollments = [], isLoading: loadingEnrollments } = useQuery({
    queryKey: ['teacher-enrollments-for-cert'],
    queryFn: async () => {
      const courses = await getCourses({ page: 1, pageSize: 100 });
      const courseEnrollments = await Promise.all(courses.data.map((course) => getCourseEnrollments(course.id)));
      return courseEnrollments.flat();
    },
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: () => {
      const enr = enrollments.find((e) => e.id === enrollmentId);
      if (!enr) throw new Error('Select an enrollment');
      return createCertificate({
        enrollmentId: enr.id,
        studentId: enr.studentId,
        courseId: enr.courseId,
        grade: grade || undefined,
      });
    },
    onSuccess: () => {
      toast.success('Certificate issued!');
      qc.invalidateQueries({ queryKey: ['certificates'] });
      setOpen(false);
      setEnrollmentId('');
      setGrade('A');
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to issue certificate')),
  });

  const handleDownload = async (cert: Certificate) => {
    try {
      const full = await downloadCertificate(cert.id);
      openPrintableCertificate(full);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to download certificate'));
    }
  };

  const deleteMutation = useMutation({
    mutationFn: deleteCertificate,
    onSuccess: () => {
      toast.success('Certificate deleted');
      qc.invalidateQueries({ queryKey: ['certificates'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to delete certificate')),
  });

  const certificates = (data?.data || []).filter((cert) =>
    (cert.studentName || '').toLocaleLowerCase().includes(studentSearch.trim().toLocaleLowerCase()),
  );

  return (
    <div>
      <PageHeader title="Certificates" description="Issue and manage course completion certificates">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Generate Certificate
        </Button>
      </PageHeader>

      <div className="relative mb-5 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input aria-label="Search certificates by student name" placeholder="Search by student name..." value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)} className="pl-9" />
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert, i) => (
            <motion.div key={cert.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="hover:shadow-lg transition-all">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-center mb-4">
                    <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-500/10 to-amber-500/10 flex items-center justify-center">
                      <Award className="h-8 w-8 text-violet-600" />
                    </div>
                  </div>
                  <div className="text-center mb-4">
                    <p className="font-semibold">{cert.studentName || 'Student'}</p>
                    <p className="text-sm text-muted-foreground">{cert.courseName}</p>
                    <Badge variant="outline" className="mt-2 border-violet-500/30 text-violet-600">
                      Grade: {cert.grade}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                    <span>{cert.certificateNo}</span>
                    <span>{cert.issuedDate}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" size="sm" onClick={() => handleDownload(cert)}>
                      <Download className="h-3 w-3 mr-2" /> Download / Print
                    </Button>
                    <Button variant="outline" size="sm" className="text-destructive" aria-label={`Delete certificate for ${cert.studentName || 'student'}`} disabled={deleteMutation.isPending} onClick={() => { if (confirm(`Delete certificate ${cert.certificateNo}?`)) deleteMutation.mutate(cert.id); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {certificates.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-12">{studentSearch ? 'No certificates found for that student.' : 'No certificates issued yet.'}</p>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Issue Certificate</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Enrollment (Student — Course)</Label>
              <Select value={enrollmentId} onValueChange={(v) => setEnrollmentId(v as string)} disabled={loadingEnrollments}>
                <SelectTrigger><SelectValue placeholder="Select enrollment">{(() => { const selected = enrollments.find((enrollment) => enrollment.id === enrollmentId); return selected ? `${selected.studentName} — ${selected.courseName}` : undefined; })()}</SelectValue></SelectTrigger>
                <SelectContent>
                  {enrollments.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.studentName} — {e.courseName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {loadingEnrollments && <p className="text-xs text-muted-foreground">Loading your course enrollments…</p>}
              {!loadingEnrollments && enrollments.length === 0 && <p className="text-xs text-muted-foreground">No students are enrolled in your courses.</p>}
            </div>
            <div className="space-y-2">
              <Label>Grade</Label>
              <Input value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="A+" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              disabled={!enrollmentId || createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Issue Certificate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
