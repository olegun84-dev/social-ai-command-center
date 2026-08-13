type Account = { access_token_enc: string; external_id?: string; [k: string]: any };
type Payload = { caption: string; hashtags: string[]; cta: string };
export type PublishResult = { ok: boolean; response?: any; error?: string };

export async function publishAdapter(platform: string, account: Account, payload: Payload): Promise<PublishResult> {
  switch (platform) {
    case 'instagram': return publishMeta('instagram', account, payload);
    case 'facebook':  return publishMeta('facebook', account, payload);
    case 'tiktok':    return notImplemented('TikTok');
    case 'linkedin':  return notImplemented('LinkedIn');
    case 'x':         return notImplemented('X');
    case 'youtube':   return notImplemented('YouTube');
    default:          return { ok: false, error: `Unsupported platform: ${platform}` };
  }
}

async function publishMeta(surface: string, _account: Account, _payload: Payload): Promise<PublishResult> {
  const hasCreds = !!Deno.env.get('META_APP_ID') && !!Deno.env.get('META_APP_SECRET');
  if (!hasCreds) return { ok: false, error: `${surface} credentials not configured.` };
  return { ok: false, error: `${surface} adapter not yet implemented.` };
}

function notImplemented(name: string): PublishResult {
  return { ok: false, error: `${name} adapter not yet implemented. Use DEMO mode or configure the integration.` };
}