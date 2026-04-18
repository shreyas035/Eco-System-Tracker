'use client';

import { useEffect, useMemo, useState } from 'react';
import { format, subDays } from 'date-fns';
import { BrainCircuit, LoaderCircle, Zap } from 'lucide-react';
import { toast } from 'sonner';

import { ElectricityLogger } from '@/components/logger/ElectricityLogger';
import { FoodLogger } from '@/components/logger/FoodLogger';
import { TravelLogger } from '@/components/logger/TravelLogger';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getRecommendations, predictEmission } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { getDateRangeLogs, getLogForDate, getUserProfile, saveDailyLogs, saveRecommendations } from '@/lib/firestore';
import type { DailyLogDocument, ElectricityLog, FoodLog, Recommendation, TravelLog, UserProfile } from '@/types';

const TABS = ['travel', 'electricity', 'food'] as const;

export default function LogPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('travel');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [todayLog, setTodayLog] = useState<DailyLogDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGeneratingCoach, setIsGeneratingCoach] = useState(false);
  const [saveLabel, setSaveLabel] = useState<string | null>(null);
  const today = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

  useEffect(() => {
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const [savedProfile, log] = await Promise.all([getUserProfile(user.uid), getLogForDate(user.uid, today)]);
        setProfile(savedProfile);
        setTodayLog(log);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not load your daily log');
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [today, user]);

  async function syncRecommendations(nextLog: DailyLogDocument) {
    if (!user || !profile) return;
    setIsGeneratingCoach(true);
    try {
      const foodItems = nextLog.food.flatMap((food) => food.items.map((item) => item.name));
      const transportMode = nextLog.travel.at(-1)?.mode ?? profile.transportMode;
      const travelKm = nextLog.travel.reduce((sum, item) => sum + item.distanceKm, 0);
      const electricityKwh = nextLog.electricity.reduce((sum, item) => sum + item.kwh, 0);

      const prediction = await predictEmission({
        travel_km: travelKm,
        transport_mode: transportMode,
        electricity_kwh: electricityKwh,
        diet_type: profile.dietType,
        food_items: foodItems,
        household_size: profile.householdSize,
      });

      const history = await getDateRangeLogs(user.uid, subDays(new Date(), 6), new Date());
      const historyAvg = history.length
        ? Number((history.reduce((sum, item) => sum + item.summary.totalKg, 0) / history.length).toFixed(2))
        : nextLog.summary.totalKg;

      const recommendationResponse = await getRecommendations({
        user_id: user.uid,
        daily_emission_kg: nextLog.summary.totalKg,
        breakdown: prediction.breakdown,
        transport_mode: transportMode,
        travel_km: travelKm,
        diet_type: profile.dietType,
        history_avg_7day: historyAvg,
      });

      const recommendations = recommendationResponse.recommendations as Recommendation[];
      await saveRecommendations(user.uid, today, recommendations);
      setTodayLog((prev) => (prev ? { ...prev, summary: { ...prev.summary, recommendations } } : prev));
      toast.success('Carbon Coach refreshed with new reduction plans');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Saved your log, but coach insights could not update yet');
    } finally {
      setIsGeneratingCoach(false);
    }
  }

  async function persistLog(kind: 'travel' | 'electricity' | 'food', entry: TravelLog | ElectricityLog | FoodLog, successMessage: string) {
    if (!user || !todayLog) return;
    try {
      setSaveLabel(`Saving ${kind} log...`);
      if (kind === 'travel') {
        await saveDailyLogs(user.uid, today, { travel: [...todayLog.travel, entry as TravelLog] });
      } else if (kind === 'electricity') {
        await saveDailyLogs(user.uid, today, { electricity: [...todayLog.electricity, entry as ElectricityLog] });
      } else {
        await saveDailyLogs(user.uid, today, { food: [...todayLog.food, entry as FoodLog] });
      }
      const refreshed = await getLogForDate(user.uid, today);
      setTodayLog(refreshed);
      toast.success(successMessage);
      void syncRecommendations(refreshed);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Could not save ${kind} activity`);
    } finally {
      setSaveLabel(null);
    }
  }

  async function handleTravelSave(entry: TravelLog) {
    await persistLog('travel', entry, 'Travel activity logged instantly');
  }

  async function handleElectricitySave(entry: ElectricityLog) {
    await persistLog('electricity', entry, 'Electricity activity logged instantly');
  }

  async function handleFoodSave(entry: FoodLog) {
    await persistLog('food', entry, 'Food activity logged instantly');
  }

  if (loading || !todayLog) {
    return <Skeleton className="h-[70vh]" />;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Daily Activity Logger</CardTitle>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.2em] text-emerald-200/80 backdrop-blur-xl">
              <Zap className="h-3.5 w-3.5" /> Optimized save flow
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`rounded-full border px-4 py-2 text-sm capitalize backdrop-blur-xl transition ${activeTab === tab ? 'border-emerald-400/25 bg-emerald-400/15 text-emerald-200' : 'border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10'}`}>
                {tab}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === 'travel' ? <TravelLogger onSave={handleTravelSave} /> : null}
          {activeTab === 'electricity' ? <ElectricityLogger onSave={handleElectricitySave} /> : null}
          {activeTab === 'food' ? <FoodLogger onSave={handleFoodSave} /> : null}
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Today at a glance</CardTitle></CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Travel</p><p className="mt-2 text-3xl">{todayLog.summary.travelKg.toFixed(2)} kg</p></div>
            <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Electricity</p><p className="mt-2 text-3xl">{todayLog.summary.electricityKg.toFixed(2)} kg</p></div>
            <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Food</p><p className="mt-2 text-3xl">{todayLog.summary.foodKg.toFixed(2)} kg</p></div>
            <div className="rounded-[24px] bg-emerald-400/10 p-4"><p className="text-sm text-muted-foreground">Carbon score</p><p className="mt-2 text-3xl text-emerald-200">{todayLog.summary.score}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><BrainCircuit className="h-5 w-5 text-emerald-200" />AI Recommendation Queue</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {saveLabel ? <div className="rounded-[20px] border border-cyan-300/10 bg-cyan-300/5 px-4 py-3 text-sm text-cyan-100">{saveLabel}</div> : null}
            {isGeneratingCoach ? <div className="flex items-center gap-2 rounded-[20px] border border-emerald-300/10 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-100"><LoaderCircle className="h-4 w-4 animate-spin" />Generating updated Carbon Coach insights in the background...</div> : null}
            {todayLog.summary.recommendations.length === 0 ? <p className="text-sm text-muted-foreground">Once you log an activity, EcoTrack will score it and generate personalized tips automatically.</p> : null}
            {todayLog.summary.recommendations.slice(0, 3).map((tip) => (
              <div key={tip.action} className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                <p className="font-medium">{tip.action}</p>
                <p className="mt-2 text-sm text-muted-foreground">{tip.tip}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
