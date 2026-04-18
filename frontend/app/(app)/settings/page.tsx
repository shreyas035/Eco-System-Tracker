'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { DIET_OPTIONS, TRANSPORT_OPTIONS } from '@/lib/emissionFactors';
import { useAuth } from '@/lib/auth';
import { deleteUserAccount, getUserProfile, updateUserProfile } from '@/lib/firestore';
import { auth } from '@/lib/firebase';

export default function SettingsPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const saved = await getUserProfile(user.uid);
      setProfile(saved);
    }
    void load();
  }, [user]);

  if (!profile) return <div className="glass-panel rounded-[28px] p-6 text-sm text-muted-foreground">Loading settings...</div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Profile & Preferences</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div><Label>Name</Label><Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></div>
          <div><Label>City</Label><Input value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} /></div>
          <div><Label>Country</Label><Input value={profile.country} onChange={(e) => setProfile({ ...profile, country: e.target.value })} /></div>
          <div><Label>Household size</Label><Input type="number" min="1" value={profile.householdSize} onChange={(e) => setProfile({ ...profile, householdSize: Number(e.target.value) })} /></div>
          <div className="md:col-span-2"><Label>Primary transport mode</Label><div className="mt-2 flex flex-wrap gap-2">{TRANSPORT_OPTIONS.map((item) => <button key={item} type="button" onClick={() => setProfile({ ...profile, transportMode: item })} className={`rounded-full px-4 py-2 text-sm capitalize ${profile.transportMode === item ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/5 text-muted-foreground'}`}>{item.replaceAll('_', ' ')}</button>)}</div></div>
          <div className="md:col-span-2"><Label>Diet type</Label><div className="mt-2 flex flex-wrap gap-2">{DIET_OPTIONS.map((item) => <button key={item} type="button" onClick={() => setProfile({ ...profile, dietType: item })} className={`rounded-full px-4 py-2 text-sm capitalize ${profile.dietType === item ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/5 text-muted-foreground'}`}>{item.replaceAll('_', ' ')}</button>)}</div></div>
          <div><Label>Monthly target reduction (%)</Label><Input type="number" min="1" max="100" value={profile.targetReduction} onChange={(e) => setProfile({ ...profile, targetReduction: Number(e.target.value) })} /></div>
          <div className="flex items-center justify-between rounded-[24px] border border-white/10 bg-white/5 px-4 py-3"><div><p className="font-medium">Notifications</p><p className="text-sm text-muted-foreground">Receive reminders and challenge nudges.</p></div><Switch checked={notifications} onCheckedChange={setNotifications} /></div>
          <div className="md:col-span-2 flex flex-wrap gap-3">
            <Button onClick={async () => { await updateUserProfile(user!.uid, { ...profile, notifications }); toast.success('Settings updated'); }}>Save changes</Button>
            <Button variant="destructive" onClick={async () => {
              if (!auth.currentUser) return;
              await deleteUserAccount({ uid: user!.uid, authUser: auth.currentUser });
              toast.success('Account deleted');
            }}>Delete account</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

