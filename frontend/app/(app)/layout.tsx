'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { getUserProfile } from '@/lib/firestore';
import { useAuth } from '@/lib/auth';

export default function ProtectedAppLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [checkingProfile, setCheckingProfile] = useState(true);

  useEffect(() => {
    async function checkProfile() {
      if (!user) return;
      try {
        const profile = await getUserProfile(user.uid);
        if (!profile) {
          router.replace('/onboarding');
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not load your profile right now');
      } finally {
        setCheckingProfile(false);
      }
    }

    if (!loading && user) {
      void checkProfile();
    }
    if (!loading && !user) {
      setCheckingProfile(false);
      router.replace('/login');
    }
  }, [loading, router, user]);

  if (loading || checkingProfile) {
    return (
      <div className="min-h-screen p-6 md:p-10">
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <Skeleton className="hidden h-[85vh] lg:block" />
          <div className="space-y-6">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-[70vh] w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 pb-24 md:p-6 lg:p-8">
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Sidebar />
        <div className="min-w-0">
          <Header title="EcoTrack Workspace" subtitle="Your live command center for footprints, trends, and low-carbon wins." />
          {children}
        </div>
      </div>
    </div>
  );
}
