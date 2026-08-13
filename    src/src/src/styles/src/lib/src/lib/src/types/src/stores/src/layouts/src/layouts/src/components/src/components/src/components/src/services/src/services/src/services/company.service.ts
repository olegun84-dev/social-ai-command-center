import { supabase } from '@/lib/supabase';
import { ok, fail, type ApiResult } from './api';
import type { Company } from '@/types/database';

export async function listMyCompanies(): Promise<ApiResult<Company[]>> {
  const { data, error } = await supabase
    .from('company_members')
    .select('company:companies(*)')
    .returns<Array<{ company: Company }>>();
  if (error) return fail(error.message);
  return ok(data.map((d) => d.company));
}

export async function createCompany(name: string): Promise<ApiResult<Company>> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail('Not authenticated.');
  const { data, error } = await supabase
    .from('companies')
    .insert({ name, owner_id: user.id })
    .select()
    .single();
  if (error) return fail(error.message);
  return ok(data, 'Company created.');
}