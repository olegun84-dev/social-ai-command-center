import { supabase } from '@/lib/supabase';
import { ok, fail, type ApiResult } from './api';

export async function signIn(email: string, password: string): Promise<ApiResult> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return fail(error.message, humanAuthError(error.message));
  return ok(null, 'Signed in.');
}

export async function signUp(email: string, password: string, fullName: string): Promise<ApiResult> {
  const { error } = await supabase.auth.signUp({
    email, password, options: { data: { full_name: fullName } },
  });
  if (error) return fail(error.message, humanAuthError(error.message));
  return ok(null, 'Account created. Check your email to confirm.');
}

export async function sendPasswordReset(email: string): Promise<ApiResult> {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) return fail(error.message, humanAuthError(error.message));
  return ok(null, 'Reset link sent. Check your inbox.');
}

function humanAuthError(msg: string): string {
  if (msg.includes('Invalid login credentials')) return 'Incorrect email or password. Please try again.';
  if (msg.includes('already registered')) return 'That email is already registered. Try signing in instead.';
  if (msg.includes('Password should be')) return 'Password must be at least 6 characters.';
  return msg;
}