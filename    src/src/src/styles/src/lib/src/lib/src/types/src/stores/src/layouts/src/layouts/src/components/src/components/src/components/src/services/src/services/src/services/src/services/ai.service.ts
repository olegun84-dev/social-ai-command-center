import { supabase } from '@/lib/supabase';
import { ok, fail, type ApiResult } from './api';

export type AgentType =
  | 'brand_strategist' | 'content_planner' | 'copywriter'
  | 'creative_director' | 'platform_optimizer' | 'qa' | 'chat';

export async function runAgent(
  companyId: string,
  agentType: AgentType,
  input: Record<string, unknown>,
): Promise<ApiResult<any>> {
  const { data, error } = await supabase.functions.invoke('ai-orchestrator', {
    body: { company_id: companyId, agent_type: agentType, input },
  });
  if (error) return fail(error.message, 'AI request failed. Please try again.');
  if (!data?.success) return fail(data?.error ?? 'Unknown AI error', data?.message);
  return ok(data.data, data.message);
}