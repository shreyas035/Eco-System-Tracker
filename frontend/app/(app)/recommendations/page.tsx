'use client';

import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';

import { TipsCard } from '@/components/dashboard/TipsCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth';
import { getLogForDate, getMonthlySummary, getUserStats } from '@/lib/firestore';
import type { Recommendation } from '@/types';

export default function RecommendationsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [payload, setPayload] = useState<any>(null);
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [todayLog, monthSummary, stats] = await Promise.all([getLogForDate(user.uid, today), getMonthlySummary(user.uid), getUserStats(user.uid)]);
      setPayload({ todayLog, monthSummary, stats });
      setLoading(false);
    }
    void load();
  }, [today, user]);

  const topPlan = useMemo(() => {
    const tips = (payload?.todayLog?.summary?.recommendations ?? []) as Recommendation[];
    return [...tips].sort((a, b) => (b.priority_score ?? 0) - (a.priority_score ?? 0))[0];
  }, [payload]);

  if (loading || !payload || !user) return <Skeleton className="h-[70vh]" />;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <TipsCard uid={user.uid} date={today} tips={payload.todayLog.summary.recommendations} />
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Coach Summary</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">This month total</p><p className="mt-2 font-display text-4xl text-emerald-200">{payload.monthSummary.totalEmissionKg.toFixed(2)} kg</p></div>
            <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Carbon saved from followed plans</p><p className="mt-2 font-display text-4xl text-emerald-100">{(payload.stats.carbonSavedKg ?? 0).toFixed(1)} kg</p></div>
            <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Plans you are following</p><p className="mt-2 font-display text-4xl text-emerald-100">{payload.stats.tipsFollowed ?? 0}</p></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Best Reduction Move</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {!topPlan ? <p className="text-sm text-muted-foreground">Log today\'s activities to let Carbon Coach identify your strongest reduction move.</p> : null}
            {topPlan ? (
              <>
                <div className="rounded-[24px] bg-emerald-400/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-emerald-200/75">Top plan</p>
                  <p className="mt-2 text-xl font-semibold text-white">{topPlan.action}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{topPlan.why_this_matters}</p>
                </div>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
                  <div className="rounded-[20px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Daily saving</p><p className="mt-2 text-2xl text-emerald-200">{topPlan.savings_kg_day.toFixed(2)} kg</p></div>
                  <div className="rounded-[20px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Yearly potential</p><p className="mt-2 text-2xl text-emerald-200">{topPlan.savings_kg_year?.toFixed(1) ?? '--'} kg</p></div>
                  <div className="rounded-[20px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Category share</p><p className="mt-2 text-2xl text-white">{topPlan.category_share_pct?.toFixed(1) ?? '--'}%</p></div>
                  <div className="rounded-[20px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Time window</p><p className="mt-2 text-sm text-white">{topPlan.timeframe ?? '--'}</p></div>
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
