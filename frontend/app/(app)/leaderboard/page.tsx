'use client';

import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth';
import { completeChallenge, getChallenges, getLeaderboard, joinChallenge } from '@/lib/firestore';

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [challenges, setChallenges] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [board, challengeItems] = await Promise.all([getLeaderboard(), getChallenges(user.uid)]);
      setLeaderboard(board);
      setChallenges(challengeItems);
      setLoading(false);
    }
    void load();
  }, [user]);

  if (loading || !user) return <Skeleton className="h-[70vh]" />;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <Card>
        <CardHeader><CardTitle>Community Leaderboard</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {leaderboard.length === 0 ? <p className="text-sm text-muted-foreground">Leaderboard will populate as users log their footprint.</p> : null}
          {leaderboard.map((entry, index) => (
            <div key={entry.uid} className="flex items-center justify-between rounded-[24px] border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 font-display text-xl text-emerald-200">#{index + 1}</div>
                <div>
                  <p className="font-medium">{entry.displayName}</p>
                  <p className="text-sm text-muted-foreground">{entry.city}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-display text-2xl text-emerald-200">{entry.carbonScore}</p>
                <p className="text-xs text-muted-foreground">{entry.weeklyEmissionKg} kg this week</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Weekly Challenges</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {challenges.map((challenge) => (
            <div key={challenge.id} className="rounded-[24px] border border-white/10 bg-white/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-white">{challenge.title}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{challenge.description}</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-emerald-200">Reward · {challenge.xpReward} XP</p>
                </div>
                <Trophy className="h-5 w-5 text-emerald-200" />
              </div>
              <div className="mt-4 flex gap-2">
                {!challenge.joined ? (
                  <Button size="sm" onClick={async () => { await joinChallenge(user.uid, challenge.id); toast.success('Challenge joined'); setChallenges((prev) => prev.map((item) => item.id === challenge.id ? { ...item, joined: true } : item)); }}>Join</Button>
                ) : null}
                {challenge.joined && !challenge.completed ? (
                  <Button variant="outline" size="sm" onClick={async () => { await completeChallenge(user.uid, challenge); toast.success('Challenge marked complete'); setChallenges((prev) => prev.map((item) => item.id === challenge.id ? { ...item, completed: true, progress: 100 } : item)); }}>Mark complete</Button>
                ) : null}
                {challenge.completed ? <Button variant="secondary" size="sm">Completed</Button> : null}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

