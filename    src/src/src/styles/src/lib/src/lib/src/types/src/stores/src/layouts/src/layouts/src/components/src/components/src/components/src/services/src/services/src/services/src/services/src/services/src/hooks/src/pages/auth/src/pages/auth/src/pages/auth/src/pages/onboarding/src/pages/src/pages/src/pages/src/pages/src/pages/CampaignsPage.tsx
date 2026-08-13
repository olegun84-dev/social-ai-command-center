import { useQuery } from '@tanstack/react-query';
import { Megaphone, Plus } from 'lucide-react';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { supabase } from '@/lib/supabase';
import { EmptyState } from '@/components/EmptyState';
import { format } from 'date-fns';

export function CampaignsPage() {
  const { company } = useActiveCompany();
  const { data: campaigns = [] } = useQuery({
    queryKey: ['campaigns', company?.id],
    queryFn: async () => {
      const { data } = await supabase.from('campaigns').select('*').eq('company_id', company!.id).order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!company,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Campaigns</h1>
        <button className="flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm text-white hover:opacity-90">
          <Plus size={16} /> New campaign
        </button>
      </div>
      {campaigns.length === 0 ? (
        <EmptyState title="No campaigns yet" description="Create a campaign and let the AI generate a strategy, calendar, and content." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {campaigns.map((c: any) => (
            <div key={c.id} className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-2 font-semibold"><Megaphone size={16} className="text-primary" />{c.name}</div>
              <p className="mt-1 text-sm text-muted-foreground">{c.objective || 'No objective set'}</p>
              {c.start_date && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {format(new Date(c.start_date), 'MMM d')} – {c.end_date ? format(new Date(c.end_date), 'MMM d') : '...'}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}