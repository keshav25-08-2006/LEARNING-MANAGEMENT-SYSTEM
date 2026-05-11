'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { AuthGuard } from '@/components/auth/auth-guard';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={['student']}>
      <DashboardLayout>{children}</DashboardLayout>
    </AuthGuard>
  );
}
