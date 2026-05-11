'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { mockStudents } from '@/lib/mock-data';
import { Check, X, Clock, Save } from 'lucide-react';
import { toast } from 'sonner';

type Status = 'present' | 'absent' | 'late';

export default function TeacherAttendancePage() {
  const [selectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<string, Status>>({});

  const markAttendance = (studentId: string, status: Status) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const statusColors: Record<Status, string> = {
    present: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30',
    absent: 'bg-red-500/10 text-red-600 border-red-500/30',
    late: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
  };

  return (
    <div>
      <PageHeader title="Attendance" description="Mark daily attendance for your students">
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => toast.success('Attendance saved!')}>
          <Save className="h-4 w-4 mr-2" /> Save Attendance
        </Button>
      </PageHeader>

      <div className="flex items-center gap-4 mb-6">
        <div className="text-sm font-medium">Date: <span className="text-violet-600">{selectedDate}</span></div>
        <Select defaultValue="c1">
          <SelectTrigger className="w-[250px]"><SelectValue placeholder="Select course" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="c1">Full-Stack Web Development</SelectItem>
            <SelectItem value="c2">Data Science with Python</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Students</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {mockStudents.map((student, i) => (
            <motion.div key={student.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8"><AvatarFallback className="text-xs bg-blue-500/10 text-blue-600">{student.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback></Avatar>
                <div><p className="text-sm font-medium">{student.name}</p><p className="text-xs text-muted-foreground">{student.enrollmentNo}</p></div>
              </div>
              <div className="flex items-center gap-2">
                {(['present', 'absent', 'late'] as Status[]).map((status) => (
                  <Button key={status} size="sm" variant="outline"
                    className={attendance[student.id] === status ? statusColors[status] : ''}
                    onClick={() => markAttendance(student.id, status)}
                  >
                    {status === 'present' ? <Check className="h-3 w-3 mr-1" /> : status === 'absent' ? <X className="h-3 w-3 mr-1" /> : <Clock className="h-3 w-3 mr-1" />}
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Button>
                ))}
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
