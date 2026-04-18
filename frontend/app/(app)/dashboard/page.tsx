'use client';

import { useEffect, useMemo, useState } from 'react';
import { format, subDays } from 'date-fns';
import { motion } from 'framer-motion';
import { Globe2, MoveRight, Trees } from 'lucide-react';

import { BadgeCard } from '@/components/dashboard/BadgeCard';
import { ScoreCard } from '@/components/dashboard/ScoreCard';
import { StreakCard } from '@/components/dashboard/StreakCard';
import { TipsCard } from '@/components/dashboard/TipsCard';
import { CategoryDonut } from '@/components/charts/CategoryDonut';
import { EmissionGauge } from '@/components/charts/EmissionGauge';
import { GlobalComparison } from '@/components/charts/GlobalComparison';
import { MonthlyHeatmap } from '@/components/charts/MonthlyHeatmap';
import { TrendLineChart } from '@/components/charts/TrendLineChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { calculateTargetProgress } from '@/lib/carbonScore';
import { useAuth } from '@/lib/auth';
import { getBadges, getDateRangeLogs, getLogForDate, getMonthlySummary, getUserProfile, getUserStats } from '@/lib/firestore';

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    async function load() {
      if (!user) {
        setLoading(false);
        setData(null);
        return;
      }
      const today = format(new Date(), 'yyyy-MM-dd');
      const [profile, stats, badges, todayLog, weekLogs, monthSummary] = await Promise.all([
        getUserProfile(user.uid),
        getUserStats(user.uid),
        getBadges(user.uid),
        getLogForDate(user.uid, today),
        getDateRangeLogs(user.uid, subDays(new Date(), 6), new Date()),
        getMonthlySummary(user.uid),
      ]);
      setData({ profile, stats, badges, todayLog, weekLogs, monthSummary });
      setLoading(false);
    }
    void load();
  }, [user]);

  const progress = useMemo(() => {
    if (!data?.profile || !data?.monthSummary) return { target: 0, progress: 0 };
    const baselineMonth = data.profile.electricityKwh * 0.82 + 90;
    return calculateTargetProgress(data.monthSummary.totalEmissionKg, baselineMonth, data.profile.targetReduction);
  }, [data]);

  if (loading || !data || !user) {
    return <div className="grid gap-6 xl:grid-cols-3"><Skeleton className="h-72" /><Skeleton className="h-72" /><Skeleton className="h-72" /></div>;
  }

  const { profile, stats, badges, todayLog, weekLogs, monthSummary } = data;
  const daily = todayLog.summary;
  const annualEstimate = Number(((monthSummary.totalEmissionKg || 0) * 12 / 1000).toFixed(2));
  const topRecommendation = daily.recommendations?.[0];

  return (
    <div className="space-y-6">
      <section className="glass-panel relative overflow-hidden rounded-[34px] px-6 py-8 md:px-8 lg:px-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(82,183,136,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(98,214,255,0.14),transparent_24%)]" />
        <div className="relative grid gap-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.28em] text-emerald-200/80">
              <Trees className="h-3.5 w-3.5" /> Planet Pulse
            </div>
            <div>
              <h2 className="max-w-3xl font-display text-4xl leading-tight text-white md:text-5xl">Your carbon command center just got more alive.</h2>
              <p className="mt-4 max-w-2xl text-base text-emerald-50/75 md:text-lg">
                EcoTrack is now reading your footprint like a living system — which habits are stressing the planet, which shifts reduce the pressure fastest, and what to do next.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[26px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Today</p>
                <p className="mt-2 text-3xl font-semibold text-white">{daily.totalKg.toFixed(2)} kg</p>
                <p className="mt-1 text-sm text-emerald-200/80">Live footprint</p>
              </div>
              <div className="rounded-[26px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Saved</p>
                <p className="mt-2 text-3xl font-semibold text-emerald-100">{(stats.carbonSavedKg ?? 0).toFixed(1)} kg</p>
                <p className="mt-1 text-sm text-emerald-200/80">Projected through plans</p>
              </div>
              <div className="rounded-[26px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Top move</p>
                <p className="mt-2 text-lg font-semibold text-white">{topRecommendation?.action ?? 'Log to unlock'}</p>
                <p className="mt-1 text-sm text-emerald-200/80">{topRecommendation ? `${topRecommendation.savings_kg_month.toFixed(1)} kg/month` : 'Awaiting data'}</p>
              </div>
            </div>
          </div>

          <div className="relative flex min-h-[280px] items-center justify-center">
            <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} className="dashboard-orb" />
            <div className="dashboard-float-card left-[4%] top-[8%] px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-200/75">Earth mode</p>
              <p className="mt-1 text-lg text-white">Recovering</p>
            </div>
            <div className="dashboard-float-card secondary right-[2%] bottom-[8%] px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-cyan-200/75">Best switch</p>
              <p className="mt-1 text-sm text-white">{topRecommendation?.category ?? 'travel'} <MoveRight className="mx-1 inline h-4 w-4" /> lower carbon</p>
            </div>
            <div className="absolute inset-0 -z-10 rounded-full bg-emerald-400/10 blur-3xl" />
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}><ScoreCard score={daily.score} label="Today’s climate band" totalKg={daily.totalKg} /></motion.div>
        <Card className="relative overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(98,214,255,0.12),transparent_34%)]" /><CardHeader><CardTitle>Daily Carbon Score Gauge</CardTitle></CardHeader><CardContent><EmissionGauge score={daily.score} /></CardContent></Card>
        <StreakCard streak={stats.currentStreak} xp={stats.totalXP} carbonSavedKg={stats.carbonSavedKg ?? 0} tipsFollowed={stats.tipsFollowed ?? 0} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="min-h-[360px] overflow-hidden"><CardHeader><CardTitle>7-Day Emission Trend</CardTitle></CardHeader><CardContent className="h-[280px]"><TrendLineChart labels={weekLogs.map((item: any) => item.date.slice(5))} travel={weekLogs.map((item: any) => item.summary.travelKg)} electricity={weekLogs.map((item: any) => item.summary.electricityKg)} food={weekLogs.map((item: any) => item.summary.foodKg)} /></CardContent></Card>
        <Card className="overflow-hidden"><CardHeader><CardTitle>Category Breakdown</CardTitle></CardHeader><CardContent className="grid items-center gap-4 lg:grid-cols-[0.8fr_1.2fr]"><div className="mx-auto max-w-sm"><CategoryDonut travel={daily.travelKg} electricity={daily.electricityKg} food={daily.foodKg} /></div><div className="grid gap-3"><div className="rounded-[20px] bg-white/5 p-4"><p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Travel pressure</p><p className="mt-2 text-2xl text-white">{daily.travelKg.toFixed(2)} kg</p></div><div className="rounded-[20px] bg-white/5 p-4"><p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Energy pressure</p><p className="mt-2 text-2xl text-white">{daily.electricityKg.toFixed(2)} kg</p></div><div className="rounded-[20px] bg-white/5 p-4"><p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Food pressure</p><p className="mt-2 text-2xl text-white">{daily.foodKg.toFixed(2)} kg</p></div></div></CardContent></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="min-h-[320px] overflow-hidden"><CardHeader><CardTitle>Monthly Heatmap Calendar</CardTitle></CardHeader><CardContent className="h-[240px]"><MonthlyHeatmap days={monthSummary.days.map((item: any) => ({ date: item.date, totalKg: item.summary.totalKg }))} /></CardContent></Card>
        <Card className="overflow-hidden">
          <CardHeader><CardTitle>Monthly Progress</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <p className="text-sm text-muted-foreground">Current month vs target</p>
              <p className="mt-2 font-display text-4xl text-emerald-200">{progress.progress}%</p>
              <p className="mt-2 text-sm text-muted-foreground">Target emission cap: {progress.target.toFixed(2)} kg</p>
            </div>
            <Progress value={Math.max(0, Math.min(100, progress.progress))} />
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-[20px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Best day</p><p className="mt-2 text-lg text-white">{monthSummary.bestDay?.date ?? '--'}</p></div>
              <div className="rounded-[20px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Trend vs last month</p><p className="mt-2 text-lg text-white">{monthSummary.trendPct}%</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="min-h-[320px] overflow-hidden"><CardHeader><CardTitle className="flex items-center gap-2"><Globe2 className="h-5 w-5 text-emerald-200" />Global Comparison</CardTitle></CardHeader><CardContent className="h-[250px]"><GlobalComparison userAnnual={annualEstimate} /></CardContent></Card>
        <TipsCard uid={user.uid} date={format(new Date(), 'yyyy-MM-dd')} tips={daily.recommendations} />
      </div>

      <BadgeCard badges={badges} />
    </div>
  );
}
