import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Instagram, Facebook, Youtube, Linkedin, Twitter, Music2, Plug, Unplug } from 'lucide-react';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { supabase } from '@/lib/supabase';
import type { Platform } from '@/types/database';

const PLATFORMS: { id: Platform; name: string; icon: any }[] = [
  { id: 'instagram', name: 'Instagram', icon: Instagram },
  { id: 'facebook', name: 'Facebook', icon: Facebook },
  { id: 'tiktok', name: 'TikTok', icon: Music2 },
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin },
  { id: 'x', name: 'X / Twitter', icon: Twitter },
  { id: 'youtube', name: 'YouTube', icon: Youtube },
];

export function SocialAccountsPage() {
  const { company } = useActiveCompany();
  const qc = useQueryClient();

  const { data: accounts = [] } = useQuery({
    queryKey: ['social', company?.id],
    queryFn: async () => {
      const { data } = await supabase.from('social_accounts_safe' as any).select('*').eq('company_id', company!.id);
      return data ?? [];
    },
    enabled: !!company,
  });

  const getStatus = (platform: Platform) => accounts.find((a: any) => a.platform === platform);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Social Accounts</h1>
        <p className="text-sm text-muted-foreground">Connect your platforms. Unconfigured platforms run in DEMO mode.</p>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <strong>DEMO MODE is on by default.</strong> Publishing is simulated and clearly flagged. Real publishing
        activates automatically once a platform is connected with valid credentials.
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PLATFORMS.map(({ id, name, icon: Icon }) => {
          const acct = getStatus(id);
          const connected = acct?.status === 'connected';
          return (
            <div key={id} className="rounded-xl border bg-card p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon size={24} className="text-primary" />
                  <div>
                    <div className="font-semibold">{name}</div>
                    <div className="text-xs text-muted-foreground">{acct?.account_label ?? 'Not connected'}</div>
                  </div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${connected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {connected ? 'Connected' : 'Not Connected'}
                </span>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  disabled={connected}
                  onClick={() => alert('Connect this platform from Company Settings once credentials are available. DEMO mode is active until then.')}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary py-2 text-sm text-white hover:opacity-90 disabled:opacity-40"
                >
                  <Plug size={14} /> Connect
                </button>
                {connected && (
                  <button onClick={() => disconnect(id)} className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-muted">
                    <Unplug size={14} /> Disconnect
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  async function disconnect(platform: Platform) {
    if (!company) return;
    await supabase.from('social_accounts').update({ status: 'not_connected' }).eq('company_id', company.id).eq('platform', platform);
    qc.invalidateQueries({ queryKey: ['social', company.id] });
  }
}