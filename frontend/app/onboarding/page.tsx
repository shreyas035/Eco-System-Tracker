'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DIET_OPTIONS, TRANSPORT_OPTIONS } from '@/lib/emissionFactors';
import { saveUserProfile, getUserProfile } from '@/lib/firestore';
import { useAuth } from '@/lib/auth';
import type { UserProfile } from '@/types';

const steps = ['About you', 'Lifestyle baseline', 'Goals'];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<UserProfile>({
    name: '',
    email: '',
    city: '',
    country: 'India',
    householdSize: 3,
    transportMode: 'petrol_car',
    electricityKwh: 120,
    dietType: 'omnivore',
    targetReduction: 15,
    sustainabilityFocus: 'transport',
  });

  useEffect(() => {
    async function init() {
      if (!user) return;
      try {
        const existing = await getUserProfile(user.uid);
        if (existing) {
          router.replace('/dashboard');
          return;
        }
        setForm((prev) => ({ ...prev, name: user.displayName ?? prev.name, email: user.email ?? prev.email }));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not load onboarding data');
      }
    }
    if (!loading && user) void init();
    if (!loading && !user) router.replace('/login');
  }, [loading, router, user]);

  const canContinue = useMemo(() => {
    if (step === 0) return form.name && form.city && form.country;
    if (step === 1) return form.transportMode && form.electricityKwh > 0 && form.dietType;
    return form.targetReduction > 0 && form.sustainabilityFocus;
  }, [form, step]);

  async function handleSubmit() {
    if (!user) return;
    try {
      setSubmitting(true);
      await saveUserProfile(user.uid, form);
      toast.success('Profile saved. Your dashboard is ready.');
      router.push('/dashboard');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save profile');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-10">
      <Card className="overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(82,183,136,0.18),transparent_50%)]" />
        <CardHeader className="relative">
          <CardTitle className="text-3xl text-white">Build your EcoTrack profile</CardTitle>
          <CardDescription>Three quick steps and we’ll calibrate your carbon dashboard around your real lifestyle.</CardDescription>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {steps.map((item, index) => (
              <div key={item} className={`rounded-[22px] border p-4 ${index === step ? 'border-emerald-400 bg-emerald-400/10' : 'border-white/10 bg-white/5'}`}>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Step {index + 1}</p>
                <p className="mt-2 font-medium">{item}</p>
              </div>
            ))}
          </div>
        </CardHeader>
        <CardContent className="relative">
          <motion.div key={step} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 md:grid-cols-2">
            {step === 0 ? (
              <>
                <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div><Label>City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
                <div><Label>Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
                <div><Label>Household size</Label><Input type="number" min="1" value={form.householdSize} onChange={(e) => setForm({ ...form, householdSize: Number(e.target.value) })} /></div>
              </>
            ) : null}
            {step === 1 ? (
              <>
                <div className="md:col-span-2"><Label>Primary transport mode</Label><div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-3">{TRANSPORT_OPTIONS.map((item) => <button type="button" key={item} onClick={() => setForm({ ...form, transportMode: item })} className={`rounded-2xl border px-3 py-3 text-sm capitalize ${form.transportMode === item ? 'border-emerald-400 bg-emerald-400/10 text-emerald-200' : 'border-white/10 bg-white/5 text-muted-foreground'}`}>{item.replaceAll('_', ' ')}</button>)}</div></div>
                <div><Label>Average monthly electricity use (kWh)</Label><Input type="number" min="0" value={form.electricityKwh} onChange={(e) => setForm({ ...form, electricityKwh: Number(e.target.value) })} /></div>
                <div className="md:col-span-2"><Label>Diet type</Label><div className="mt-2 flex flex-wrap gap-2">{DIET_OPTIONS.map((item) => <button type="button" key={item} onClick={() => setForm({ ...form, dietType: item })} className={`rounded-full px-4 py-2 text-sm capitalize ${form.dietType === item ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/5 text-muted-foreground'}`}>{item.replaceAll('_', ' ')}</button>)}</div></div>
              </>
            ) : null}
            {step === 2 ? (
              <>
                <div><Label>Target monthly carbon reduction (%)</Label><Input type="number" min="1" max="100" value={form.targetReduction} onChange={(e) => setForm({ ...form, targetReduction: Number(e.target.value) })} /></div>
                <div className="md:col-span-2"><Label>Preferred sustainability focus</Label><div className="mt-2 flex gap-2">{(['transport', 'energy', 'food'] as const).map((item) => <button type="button" key={item} onClick={() => setForm({ ...form, sustainabilityFocus: item })} className={`rounded-full px-4 py-2 text-sm capitalize ${form.sustainabilityFocus === item ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/5 text-muted-foreground'}`}>{item}</button>)}</div></div>
              </>
            ) : null}
          </motion.div>
          <div className="mt-8 flex justify-between">
            <Button variant="outline" onClick={() => setStep((prev) => Math.max(prev - 1, 0))} disabled={step === 0}>Back</Button>
            {step < 2 ? <Button onClick={() => setStep((prev) => prev + 1)} disabled={!canContinue}>Continue</Button> : <Button onClick={handleSubmit} disabled={!canContinue || submitting}>Finish onboarding</Button>}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
