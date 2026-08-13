import { corsHeaders } from '../_shared/cors.ts';
import { supabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { qwenChat, parseJsonSafe, type ChatMessage } from '../_shared/qwen.ts';

const AGENT_TYPES = new Set([
  'brand_strategist', 'content_planner', 'copywriter',
  'creative_director', 'platform_optimizer', 'qa', 'chat',
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('Missing Authorization header.');

    const admin = supabaseAdmin();
    const { data: userData, error: userErr } = await admin.auth.getUser(authHeader.replace('Bearer ', ''));
    if (userErr || !userData.user) throw new Error('Unauthorized.');
    const userId = userData.user.id;

    const body = await req.json();
    const { company_id, agent_type, input } = body;
    if (!company_id || !AGENT_TYPES.has(agent_type)) {
      throw new Error('Invalid company_id or agent_type.');
    }

    const { data: member } = await admin
      .from('company_members')
      .select('role')
      .eq('company_id', company_id)
      .eq('user_id', userId)
      .maybeSingle();
    if (!member) throw new Error('You are not a member of this company.');

    const systemPrompt = await buildBrandContext(admin, company_id, agent_type);

    let memoryNote = '';
    if (['copywriter', 'content_planner', 'chat'].includes(agent_type) && input?.topic) {
      memoryNote = await fetchSimilarContentNote(admin, company_id, String(input.topic));
    }

    const { data: tpl } = await admin
      .from('ai_prompt_templates')
      .select('prompt')
      .eq('agent_type', agent_type)
      .eq('active', true)
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle();

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt + (tpl ? `\n\nAGENT DIRECTIVE:\n${tpl.prompt}` : '') },
    ];
    if (memoryNote) messages.push({ role: 'system', content: memoryNote });
    messages.push({ role: 'user', content: JSON.stringify(input ?? {}) });

    const result = await qwenChat({ messages, jsonMode: agent_type !== 'chat' });

    let output: any = agent_type === 'chat'
      ? { reply: result.content }
      : parseJsonSafe(result.content, {});

    if (agent_type === 'copywriter' && output?.caption) {
      output.qa = await runQa(admin, company_id, output);
    }

    await admin.from('ai_generations').insert({
      company_id, agent_type, input, output,
      model: result.model,
      prompt_tokens: result.usage?.prompt_tokens ?? null,
      completion_tokens: result.usage?.completion_tokens ?? null,
      success: true, created_by: userId,
    });

    return json({ success: true, data: output, error: null, message: 'OK' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return json({ success: false, data: null, error: message, message }, 400);
  }
});

function json(obj: unknown, status = 200) {
  return new Response(JSON.stringify(obj), {
    status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function buildBrandContext(admin: any, companyId: string, agentType: string): Promise<string> {
  const [{ data: company }, { data: brand }, { data: pillars }, { data: products }, { data: services }] =
    await Promise.all([
      admin.from('companies').select('name').eq('id', companyId).maybeSingle(),
      admin.from('brand_settings').select('*').eq('company_id', companyId).maybeSingle(),
      admin.from('content_pillars').select('name,percentage_target').eq('company_id', companyId).eq('active', true),
      admin.from('products').select('name,description,usp').eq('company_id', companyId).limit(20),
      admin.from('services').select('name,description').eq('company_id', companyId).limit(20),
    ]);

  const b = brand ?? {};
  return [
    `You are the ${agentType.replace('_', ' ')} for "${company?.name ?? 'the company'}".`,
    b.industry ? `Industry: ${b.industry}.` : '',
    b.description ? `About: ${b.description}` : '',
    b.target_audience ? `Target audience: ${b.target_audience}.` : '',
    b.brand_voice?.length ? `Brand voice: ${b.brand_voice.join(', ')}.` : '',
    b.brand_personality ? `Personality: ${b.brand_personality}.` : '',
    b.usp ? `USP: ${b.usp}.` : '',
    b.preferred_language ? `Language: ${b.preferred_language}.` : '',
    products?.length ? `Products: ${products.map((p: any) => p.name).join(', ')}.` : '',
    services?.length ? `Services: ${services.map((s: any) => s.name).join(', ')}.` : '',
    pillars?.length ? `Content pillars: ${pillars.map((p: any) => `${p.name}(${p.percentage_target}%)`).join(', ')}.` : '',
    b.forbidden_topics?.length ? `NEVER mention these topics: ${b.forbidden_topics.join(', ')}.` : '',
    b.preferred_cta ? `Preferred CTA: ${b.preferred_cta}.` : '',
    `Do NOT invent product specifications. If information is missing, mark it as "[MISSING INFO]".`,
  ].filter(Boolean).join('\n');
}

async function fetchSimilarContentNote(admin: any, companyId: string, topic: string): Promise<string> {
  const norm = topic.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');
  const { data } = await admin
    .from('posts')
    .select('caption')
    .eq('company_id', companyId)
    .textSearch('caption_tsv', norm.split(/\s+/).slice(0, 6).join(' | '))
    .limit(5);
  if (!data?.length) return '';
  const list = data.map((d: any, i: number) => `${i + 1}. ${d.caption?.slice(0, 160)}`).join('\n');
  return `Previously published/similar content (avoid repeating these ideas verbatim):\n${list}`;
}

async function runQa(admin: any, companyId: string, content: any): Promise<any> {
  const { data: brand } = await admin.from('brand_settings')
    .select('forbidden_topics,brand_voice').eq('company_id', companyId).maybeSingle();

  const messages: ChatMessage[] = [
    { role: 'system', content: 'You are a strict content QA agent. Return strict JSON: {"status":"PASS|WARNING|FAIL","score":0-100,"issues":[],"recommendations":[]}. Check brand consistency, grammar, spelling, tone, CTA, hashtags, platform suitability, duplication, missing info, risky claims, and excessive promotional language.' },
    { role: 'user', content: JSON.stringify({ content, forbidden_topics: brand?.forbidden_topics ?? [], brand_voice: brand?.brand_voice ?? [] }) },
  ];
  const res = await qwenChat({ messages, jsonMode: true, temperature: 0.2 });
  return parseJsonSafe(res.content, { status: 'WARNING', score: 50, issues: ['QA unavailable'], recommendations: [] });
}