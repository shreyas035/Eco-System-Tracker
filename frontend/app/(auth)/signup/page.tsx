'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Leaf, Mail, Lock, User2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth';

export default function SignupPage() {
  const router = useRouter();
  const { signup, loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  async function handleSignup() {
    try {
      setLoading(true);
      await signup(form.name, form.email, form.password);
      toast.success('Account created. Let\'s finish onboarding.');
      router.push('/onboarding');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not sign up');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    try {
      setLoading(true);
      await loginWithGoogle();
      router.push('/onboarding');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-lg overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(82,183,136,0.22),transparent_45%)]" />
        <CardHeader className="relative text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-200"><Leaf /></div>
          <CardTitle className="text-3xl text-white">Create your EcoTrack account</CardTitle>
          <CardDescription>Start with a climate-positive profile and build your live carbon command center.</CardDescription>
        </CardHeader>
        <CardContent className="relative space-y-4">
          <div>
            <Label>Name</Label>
            <div className="relative mt-2"><User2 className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" /><Input className="pl-10" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          </div>
          <div>
            <Label>Email</Label>
            <div className="relative mt-2"><Mail className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" /><Input className="pl-10" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          </div>
          <div>
            <Label>Password</Label>
            <div className="relative mt-2"><Lock className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" /><Input className="pl-10" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          </div>
          <Button className="w-full" onClick={handleSignup} disabled={loading}>Create account</Button>
          <Button className="w-full" variant="outline" onClick={handleGoogle} disabled={loading}>Continue with Google</Button>
          <p className="text-center text-sm text-muted-foreground">Already have an account? <Link className="text-emerald-200" href="/login">Log in</Link></p>
        </CardContent>
      </Card>
    </main>
  );
}

