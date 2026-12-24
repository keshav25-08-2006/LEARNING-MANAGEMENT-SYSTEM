'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getDashboardCharts } from '@/lib/api-service';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import type { PieLabelRenderProps } from 'recharts';

const COLORS = ['#8b5cf6', '#6366f1', '#a78bfa', '#c4b5fd', '#818cf8', '#4f46e5'];

export default function ReportsPage() {
  const { data: charts, isError, refetch } = useQuery({
    queryKey: ['dashboard-charts'],
    queryFn: getDashboardCharts,
  });

  if (isError) {
    return (
      <div>
        <PageHeader title="Reports" description="Platform analytics and insights" />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  const enrollmentData = charts?.enrollmentsByMonth || [];
  const completionData = charts?.courseCompletion || [];
  const distributionData = (charts?.courseDistribution || []).filter((d) => d.value > 0);

  return (
    <div>
      <PageHeader title="Reports" description="Platform analytics and insights" />
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader><CardTitle className="text-base">Enrollment Growth</CardTitle></CardHeader>
            <CardContent>
              {enrollmentData.length === 0 ? (
                <p className="text-sm text-muted-foreground py-20 text-center">No enrollment data yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={enrollmentData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="students" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6' }} name="Enrollments" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader><CardTitle className="text-base">Course Distribution</CardTitle></CardHeader>
            <CardContent>
              {distributionData.length === 0 ? (
                <p className="text-sm text-muted-foreground py-20 text-center">No enrolled courses yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      dataKey="value"
                      label={(props: PieLabelRenderProps) => `${props.name ?? ''} ${(((props.percent as number) ?? 0) * 100).toFixed(0)}%`}
                    >
                      {distributionData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
          <Card>
            <CardHeader><CardTitle className="text-base">Completion by Course</CardTitle></CardHeader>
            <CardContent>
              {completionData.length === 0 ? (
                <p className="text-sm text-muted-foreground py-20 text-center">No course data yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={completionData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                    <Bar dataKey="completed" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Avg Completed %" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
