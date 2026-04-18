'use client';

import { MoonStar, SunMedium, UserCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';

export function Header({ title, subtitle }: { title: string; subtitle: string }) {
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    root.classList.toggle('dark');
    setDark(root.classList.contains('dark'));
  }

  return (
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-300/80">Nature-grade analytics</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-white">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3 self-start md:self-auto">
        <Button variant="outline" size="icon" onClick={toggleTheme}>
          {dark ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
        </Button>
        <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2">
          <UserCircle2 className="h-5 w-5 text-emerald-200" />
          <div>
            <p className="text-sm font-medium">{user?.displayName ?? user?.email ?? 'Eco User'}</p>
            <button className="text-xs text-muted-foreground hover:text-emerald-200" onClick={() => logout()}>
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

