'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { AuthGuard } from '@/components/auth/auth-guard';

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={['teacher']}>
      <DashboardLayout>{children}</DashboardLayout>
    </AuthGuard>
  );
}
