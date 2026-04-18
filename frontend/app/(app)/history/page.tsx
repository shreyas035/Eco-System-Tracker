'use client';

import { useEffect, useState } from 'react';
import { endOfMonth, startOfMonth } from 'date-fns';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth';
import { exportLogsToCsv, getDateRangeLogs, getMonthlySummary } from '@/lib/firestore';

export default function HistoryPage() {
  const { user } = useAuth();
  const [start, setStart] = useState(startOfMonth(new Date()).toISOString().slice(0, 10));
  const [end, setEnd] = useState(endOfMonth(new Date()).toISOString().slice(0, 10));
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [rangeLogs, monthlySummary] = await Promise.all([getDateRangeLogs(user.uid, new Date(start), new Date(end)), getMonthlySummary(user.uid, new Date(start))]);
      setLogs(rangeLogs);
      setSummary(monthlySummary);
      setLoading(false);
    }
    void load();
  }, [end, start, user]);

  async function handleExport() {
    if (!user) return;
    const csv = await exportLogsToCsv(user.uid, new Date(start), new Date(end));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecotrack-history-${start}-to-${end}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  }

  if (loading) return <Skeleton className="h-[70vh]" />;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle>Historical Analytics</CardTitle>
          <div className="flex flex-wrap gap-3">
            <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            <Button onClick={handleExport}><Download className="mr-2 h-4 w-4" />Export CSV</Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Total emissions</p><p className="mt-2 text-3xl text-emerald-200">{summary.totalEmissionKg.toFixed(2)}</p></div>
          <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Travel</p><p className="mt-2 text-3xl">{summary.travelKg.toFixed(2)}</p></div>
          <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Electricity</p><p className="mt-2 text-3xl">{summary.electricityKg.toFixed(2)}</p></div>
          <div className="rounded-[24px] bg-white/5 p-4"><p className="text-sm text-muted-foreground">Food</p><p className="mt-2 text-3xl">{summary.foodKg.toFixed(2)}</p></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Activity Log</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {logs.length === 0 ? <p className="text-sm text-muted-foreground">No logs in this date range yet.</p> : null}
          {logs.map((entry) => (
            <div key={entry.date} className="grid gap-3 rounded-[24px] border border-white/10 bg-white/5 p-4 md:grid-cols-[1fr_repeat(4,minmax(0,1fr))]">
              <div>
                <p className="font-medium text-white">{entry.date}</p>
                <p className="text-xs text-muted-foreground">Score {entry.summary.score}</p>
              </div>
              <div><p className="text-xs text-muted-foreground">Travel</p><p className="mt-2">{entry.summary.travelKg.toFixed(2)} kg</p></div>
              <div><p className="text-xs text-muted-foreground">Electricity</p><p className="mt-2">{entry.summary.electricityKg.toFixed(2)} kg</p></div>
              <div><p className="text-xs text-muted-foreground">Food</p><p className="mt-2">{entry.summary.foodKg.toFixed(2)} kg</p></div>
              <div><p className="text-xs text-muted-foreground">Total</p><p className="mt-2 text-emerald-200">{entry.summary.totalKg.toFixed(2)} kg</p></div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

