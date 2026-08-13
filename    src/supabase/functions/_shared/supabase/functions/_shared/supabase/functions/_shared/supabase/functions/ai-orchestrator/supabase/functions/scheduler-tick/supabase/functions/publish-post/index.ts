import { supabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { publishAdapter } from './adapters.ts';

Deno.serve(async (req) => {
  try {
    const admin = supabaseAdmin();
    const { scheduled_post_id } = await req.json();
    if (!scheduled_post_id) throw new Error('scheduled_post_id required.');

    const { data: sp, error } = await admin
      .from('scheduled_posts').select('*').eq('id', scheduled_post_id).maybeSingle();
    if (error || !sp) throw new Error('Scheduled post not found.');
    if (sp.status === 'published') {
      return ok({ success: true, message: 'Already published (idempotent).' });
    }

    const { data: post } = await admin.from('posts').select('*').eq('id', sp.post_id).maybeSingle();
    const { data: variant } = await admin.from('post_variants')
      .select('*').eq('post_id', sp.post_id).eq('platform', sp.platform).maybeSingle();

    const payload = {
      caption: variant?.caption ?? post?.caption ?? '',
      hashtags: variant?.hashtags ?? post?.hashtags ?? [],
      cta: variant?.cta ?? post?.cta ?? '',
    };

    const { data: account } = await admin.from('social_accounts')
      .select('*').eq('company_id', sp.company_id).eq('platform', sp.platform).maybeSingle();

    const isLive = !sp.demo && account?.status === 'connected' && !!account.access_token_enc;

    let result: { ok: boolean; response?: any; error?: string };
    if (isLive) {
      result = await publishAdapter(sp.platform, account!, payload);
    } else {
      await new Promise((r) => setTimeout(r, 300));
      result = { ok: true, response: { demo: true, note: 'DEMO MODE - no real post published.' } };
    }

    const finalStatus = result.ok ? 'published' : 'failed';
    await admin.from('scheduled_posts').update({
      status: finalStatus,
      published_at: result.ok ? new Date().toISOString() : null,
      error_message: result.error ?? null,
    }).eq('id', sp.id);

    await admin.from('posts').update({
      status: result.ok ? 'PUBLISHED' : 'FAILED',
    }).eq('id', sp.post_id);

    await admin.from('publishing_logs').insert({
      company_id: sp.company_id, scheduled_post_id: sp.id, post_id: sp.post_id,
      platform: sp.platform, status: finalStatus, demo: !isLive,
      response: result.response ?? null, error_message: result.error ?? null,
    });

    if (!result.ok) {
      await admin.from('notifications').insert({
        company_id: sp.company_id, type: 'publish_failed',
        title: 'Publishing failed.',
        body: `Could not publish to ${sp.platform}: ${result.error ?? 'unknown error'}`,
        meta: { post_id: sp.post_id },
      });
    }

    return ok({ success: result.ok, status: finalStatus, demo: !isLive, message: result.error ?? 'Done' });
  } catch (err) {
    return ok({ success: false, error: (err as Error).message, message: (err as Error).message }, 500);
  }
});

function ok(obj: unknown, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
}