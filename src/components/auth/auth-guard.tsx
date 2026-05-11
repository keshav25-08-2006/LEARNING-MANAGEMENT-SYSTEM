'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { UserRole } from '@/types';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { isAuthenticated, role } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (allowedRoles && role && !allowedRoles.includes(role)) {
      // Redirect to correct dashboard
      const dashboards: Record<UserRole, string> = {
        super_admin: '/admin',
        teacher: '/teacher',
        student: '/student',
      };
      router.push(dashboards[role]);
    }
  }, [isAuthenticated, role, allowedRoles, router]);

  if (!isAuthenticated) return null;
  if (allowedRoles && role && !allowedRoles.includes(role)) return null;

  return <>{children}</>;
}
