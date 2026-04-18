'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Toaster } from 'sonner';

import { AuthProvider, useAuth } from '@/lib/auth';
import { ChartProvider } from '@/components/charts/ChartProvider';

function AppGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    const authRoutes = ['/login', '/signup'];
    if (!user && (pathname.startsWith('/dashboard') || pathname.startsWith('/log') || pathname.startsWith('/history') || pathname.startsWith('/recommendations') || pathname.startsWith('/leaderboard') || pathname.startsWith('/settings') || pathname.startsWith('/onboarding'))) {
      router.replace('/login');
      return;
    }
    if (user && authRoutes.includes(pathname)) {
      router.replace('/dashboard');
    }
  }, [loading, pathname, router, user]);

  return <>{children}</>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ChartProvider>
        <AppGate>
          {children}
          <Toaster richColors theme="dark" />
        </AppGate>
      </ChartProvider>
    </AuthProvider>
  );
}
