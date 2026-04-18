import { ArrowUpRight, Leaf, Orbit } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function ScoreCard({ score, label, totalKg }: { score: number; label: string; totalKg: number }) {
  return (
    <Card className="card-tilt relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(82,183,136,0.25),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(98,214,255,0.1),transparent_22%)]" />
      <CardHeader className="relative">
        <div className="flex items-center justify-between gap-4">
          <Badge>Today</Badge>
          <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 p-2 text-emerald-200"><Orbit className="h-4 w-4" /></div>
        </div>
        <CardTitle className="mt-4 text-5xl text-white">{score}</CardTitle>
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent className="relative space-y-4">
        <div className="flex items-center justify-between rounded-[24px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
          <div>
            <p className="text-sm text-muted-foreground">Daily emissions</p>
            <p className="mt-1 text-xl font-semibold text-white">{totalKg.toFixed(2)} kg CO2</p>
          </div>
          <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 p-3 text-emerald-200">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[20px] bg-black/20 p-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-emerald-200/75"><Leaf className="h-3.5 w-3.5" />Mode</div>
            <p className="mt-2 text-lg text-white">Planet recovery</p>
          </div>
          <div className="rounded-[20px] bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-emerald-200/75">Target path</div>
            <p className="mt-2 text-lg text-white">On watch</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
