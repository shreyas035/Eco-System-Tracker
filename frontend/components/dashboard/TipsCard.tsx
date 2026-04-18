'use client';

import { toast } from 'sonner';
import { ArrowRight, Gauge, ShieldCheck, Sparkles, Target } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { updateTipFollowing } from '@/lib/firestore';
import type { Recommendation } from '@/types';

const impactColors = { high: 'text-red-200', medium: 'text-amber-200', low: 'text-emerald-200' };
const difficultyColors = { easy: 'text-emerald-200', moderate: 'text-amber-200', hard: 'text-rose-200' };

export function TipsCard({ uid, date, tips }: { uid: string; date: string; tips: Recommendation[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Carbon Coach</CardTitle>
        <CardDescription>Serious reduction plays ranked by savings, effort, and category impact.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {tips.length === 0 ? <p className="text-sm text-muted-foreground">Log your day to unlock a personalized carbon reduction plan.</p> : null}
        {tips.map((tip) => (
          <div key={tip.action} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-white">{tip.action}</p>
                  <Badge className={impactColors[tip.impact]}>{tip.impact} impact</Badge>
                  {tip.difficulty ? <Badge className={difficultyColors[tip.difficulty]}>{tip.difficulty}</Badge> : null}
                </div>
                <p className="text-sm text-muted-foreground">{tip.tip}</p>
              </div>
              <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/10 px-3 py-2 text-right">
                <p className="text-xs uppercase tracking-[0.18em] text-emerald-200/70">Priority</p>
                <p className="text-xl font-semibold text-emerald-200">{tip.priority_score ?? '--'}</p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div className="rounded-[20px] bg-black/20 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground"><Gauge className="h-3.5 w-3.5" />Current vs Better</div>
                <p className="mt-3 text-sm text-white">{tip.current_emission?.toFixed(2) ?? '--'} kg <ArrowRight className="mx-1 inline h-3.5 w-3.5" /> {tip.alternative_emission?.toFixed(2) ?? '--'} kg</p>
              </div>
              <div className="rounded-[20px] bg-black/20 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground"><Sparkles className="h-3.5 w-3.5" />Savings</div>
                <p className="mt-3 text-sm text-emerald-200">{tip.savings_kg_day.toFixed(2)} kg/day · {tip.savings_kg_month.toFixed(1)} kg/month</p>
                <p className="mt-1 text-xs text-muted-foreground">{tip.savings_kg_year?.toFixed(1) ?? '--'} kg/year potential</p>
              </div>
              <div className="rounded-[20px] bg-black/20 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground"><Target className="h-3.5 w-3.5" />Category share</div>
                <p className="mt-3 text-sm text-white">{tip.category_share_pct?.toFixed(1) ?? '--'}% of your footprint</p>
              </div>
            </div>

            {tip.why_this_matters ? (
              <div className="mt-4 rounded-[20px] border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-emerald-200"><ShieldCheck className="h-3.5 w-3.5" />Why this matters</div>
                <p className="mt-2 text-sm text-muted-foreground">{tip.why_this_matters}</p>
              </div>
            ) : null}

            {tip.action_plan?.length ? (
              <div className="mt-4 rounded-[20px] bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Action plan</p>
                <div className="mt-3 space-y-2">
                  {tip.action_plan.map((step, index) => (
                    <div key={`${tip.action}-${index}`} className="flex gap-3 text-sm">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-xs text-emerald-200">{index + 1}</span>
                      <p className="text-muted-foreground">{step}</p>
                    </div>
                  ))}
                </div>
                {tip.timeframe ? <p className="mt-3 text-xs text-emerald-200/80">Window: {tip.timeframe}</p> : null}
              </div>
            ) : null}

            <div className="mt-4 flex items-center justify-between gap-4 text-sm">
              <p className="text-emerald-200">Following this tip rewards XP and adds its monthly saving to your carbon-saved tracker.</p>
              <Button
                variant={tip.following ? 'secondary' : 'outline'}
                size="sm"
                onClick={async () => {
                  await updateTipFollowing(uid, date, tip.action, !tip.following);
                  toast.success(tip.following ? 'Coach plan removed from following' : 'Coach plan added to your reduction plan');
                }}
              >
                {tip.following ? 'In Plan' : 'Add To Plan'}
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
