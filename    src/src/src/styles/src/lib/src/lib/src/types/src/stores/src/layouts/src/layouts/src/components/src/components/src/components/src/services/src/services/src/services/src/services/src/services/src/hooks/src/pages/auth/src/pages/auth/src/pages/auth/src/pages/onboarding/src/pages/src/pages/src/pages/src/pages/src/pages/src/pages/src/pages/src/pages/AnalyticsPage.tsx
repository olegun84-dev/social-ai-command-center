import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { supabase } from '@/lib/supabase';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

export function AnalyticsPage() {
  const { company } = useActiveCompany();

  const { data: analytics = [] } = useQuery({
    queryKey: ['analytics', company?.id],
    queryFn: async () => {
      const { data } = await supabase.from('analytics').select('*').eq('company_id', company!.id).limit(500);
      return data ?? [];
    },
    enabled: !!company,
  });

  const byPlatform = analytics.reduce<Record<string, number>>((acc, a: any) => {
    acc[a.platform] = (acc[a.platform] ?? 0) + Number(a.engagement ?? 0);
    return acc;
  }, {});
  const pieData = Object.entries(byPlatform).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-muted-foreground">DEMO MODE shows sample data until platforms are connected.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <h3 className="mb-3 font-semibold">Engagement by platform</h3>
          {pieData.length === 0 ? <p className="text-sm text-muted-foreground">No analytics yet.</p> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="rounded-xl border bg-card p-5">
          <h3 className="mb-3 font-semibold">Impressions by platform</h3>
          {pieData.length === 0 ? <p className="text-sm text-muted-foreground">No analytics yet.</p> : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={pieData}>
                <XAxis dataKey="name" /><YAxis /><Tooltip />
                <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}