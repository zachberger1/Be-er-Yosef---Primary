'use server';

import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase-server';

export async function signInAdmin(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    redirect('/admin-login?error=Enter%20your%20email%20and%20password');
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect('/admin-login?error=Sign-in%20failed.%20Check%20your%20credentials.');
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== 'admin') {
    await supabase.auth.signOut();
    redirect('/admin-login?error=This%20account%20is%20not%20authorized%20as%20an%20admin.');
  }

  redirect('/admin');
}

export async function signOutAdmin() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect('/admin-login');
}
