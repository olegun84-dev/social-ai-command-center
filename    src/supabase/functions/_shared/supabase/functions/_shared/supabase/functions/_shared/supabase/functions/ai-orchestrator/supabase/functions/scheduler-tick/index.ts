import { supabaseAdmin } from '../_shared/supabaseAdmin.ts';

Deno.serve(async () => {
  const admin = supabaseAdmin();
  const now = new Date().toISOString();
  const results: string[] = [];

  try {
    const { data: due, error } = await admin.rpc('claim_due_scheduled_posts', { p_now: now });
    if (error) throw error;

    for (const item of due ?? []) {
      try {
        const fnUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/publish-post`;
        const res = await fetch(fnUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ scheduled_post_id: item.id }),
        });
        const out = await res.json();
        results.push(`${item.id}: ${out.success ? 'ok' : 'fail'}`);
      } catch (e) {
        results.push(`${item.id}: error ${(e as Error).message}`);
      }
    }
    return new Response(JSON.stringify({ processed: due?.length ?? 0, results }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
});