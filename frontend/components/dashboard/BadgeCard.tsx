import { Award } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Badge as BadgeType } from '@/types';

export function BadgeCard({ badges }: { badges: BadgeType[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Badges</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-2">
        {badges.length === 0 ? <p className="text-sm text-muted-foreground">Your first badge unlocks after your first daily log.</p> : null}
        {badges.map((badge) => (
          <div key={badge.id} className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-white/5 p-4">
            <div className="rounded-full bg-emerald-400/10 p-2 text-emerald-200"><Award className="h-4 w-4" /></div>
            <div>
              <p className="font-medium">{badge.name}</p>
              <p className="text-xs text-muted-foreground">Earned {new Date(badge.earnedAt).toLocaleDateString()}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

