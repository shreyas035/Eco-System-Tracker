'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Leaf, Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile } from '@/lib/firestore';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  async function routeAfterAuth() {
    const uid = auth.currentUser?.uid;
    if (!uid) return router.push('/dashboard');
    const profile = await getUserProfile(uid);
    router.push(profile ? '/dashboard' : '/onboarding');
  }

  async function handleLogin() {
    try {
      setLoading(true);
      await login(form.email, form.password);
      toast.success('Welcome back');
      await routeAfterAuth();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not log in');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    try {
      setLoading(true);
      await loginWithGoogle();
      await routeAfterAuth();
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
          <CardTitle className="text-3xl text-white">Welcome back to EcoTrack</CardTitle>
          <CardDescription>Log in to keep your climate streak alive.</CardDescription>
        </CardHeader>
        <CardContent className="relative space-y-4">
          <div>
            <Label>Email</Label>
            <div className="relative mt-2"><Mail className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" /><Input className="pl-10" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          </div>
          <div>
            <Label>Password</Label>
            <div className="relative mt-2"><Lock className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" /><Input className="pl-10" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          </div>
          <Button className="w-full" onClick={handleLogin} disabled={loading}>Log in</Button>
          <Button className="w-full" variant="outline" onClick={handleGoogle} disabled={loading}>Continue with Google</Button>
          <p className="text-center text-sm text-muted-foreground">New here? <Link className="text-emerald-200" href="/signup">Create an account</Link></p>
        </CardContent>
      </Card>
    </main>
  );
}

