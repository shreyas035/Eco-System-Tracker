import { Flame, Leaf, Sparkles } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function StreakCard({ streak, xp, carbonSavedKg, tipsFollowed }: { streak: number; xp: number; carbonSavedKg: number; tipsFollowed: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Momentum</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        <div className="rounded-[24px] bg-white/5 p-4">
          <div className="flex items-center gap-3 text-emerald-200"><Flame className="h-5 w-5" />Current streak</div>
          <p className="mt-3 font-display text-4xl">{streak}</p>
        </div>
        <div className="rounded-[24px] bg-white/5 p-4">
          <div className="flex items-center gap-3 text-emerald-200"><Sparkles className="h-5 w-5" />Total XP</div>
          <p className="mt-3 font-display text-4xl text-emerald-200">{xp}</p>
        </div>
        <div className="rounded-[24px] bg-white/5 p-4">
          <div className="flex items-center gap-3 text-emerald-200"><Leaf className="h-5 w-5" />Carbon saved</div>
          <p className="mt-3 font-display text-3xl text-emerald-100">{carbonSavedKg.toFixed(1)} kg</p>
        </div>
        <div className="rounded-[24px] bg-white/5 p-4">
          <p className="text-sm text-muted-foreground">Coach plans followed</p>
          <p className="mt-3 font-display text-4xl text-emerald-200">{tipsFollowed}</p>
        </div>
      </CardContent>
    </Card>
  );
}
