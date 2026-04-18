'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Footprints, History, Lightbulb, Settings, Trophy } from 'lucide-react';

import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { href: '/log', label: 'Log', icon: Footprints },
  { href: '/history', label: 'History', icon: History },
  { href: '/recommendations', label: 'Tips', icon: Lightbulb },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="glass-panel hidden h-[calc(100vh-2rem)] w-72 flex-col justify-between rounded-[32px] p-6 lg:flex">
        <div>
          <div className="mb-10">
            <p className="font-display text-3xl font-semibold text-emerald-200">EcoTrack</p>
            <p className="mt-2 text-sm text-muted-foreground">Team Code Cracker · Hackfest 2026</p>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-all',
                    pathname === item.href ? 'bg-emerald-400/15 text-emerald-100 shadow-lg shadow-emerald-950/20' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="rounded-[28px] border border-emerald-400/20 bg-emerald-400/10 p-4">
          <p className="font-medium text-emerald-200">3D Carbon Studio</p>
          <p className="mt-1 text-sm text-emerald-50/75">Track patterns, unlock tips, and keep your footprint grounded.</p>
        </div>
      </aside>

      <nav className="fixed inset-x-4 bottom-4 z-50 flex rounded-full border border-white/10 bg-[#09110B]/90 p-2 backdrop-blur-xl lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={cn('flex flex-1 flex-col items-center rounded-full py-2 text-[10px]', pathname === item.href ? 'bg-emerald-400/15 text-emerald-200' : 'text-muted-foreground')}>
              <Icon className="mb-1 h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

