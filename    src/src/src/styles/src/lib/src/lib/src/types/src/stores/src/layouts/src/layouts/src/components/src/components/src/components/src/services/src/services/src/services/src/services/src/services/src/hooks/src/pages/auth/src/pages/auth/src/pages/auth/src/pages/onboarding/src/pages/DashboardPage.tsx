import { useQuery } from '@tanstack/react-query';
import {
  CalendarDays, CheckCircle2, Clock3, AlertTriangle, Sparkles, TrendingUp,
} from 'lucide-react';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { listPosts } from '@/services/posts.service';
import { StatCard } from '@/components/StatCard';
import { EmptyState } from '@/components/EmptyState';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const { company, loading: companyLoading } = useActiveCompany();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['posts', company?.id],
    queryFn: () => listPosts(company!.id).then((r) => r.data ?? []),
    enabled: !!company,
  });

  if (companyLoading || isLoading) return <Loading />;
  if (!company) return <EmptyState title="No company yet" description="Complete onboarding to create your first company." />;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonth = posts.filter((p) => p.scheduled_at && new Date(p.scheduled_at) >= monthStart);
  const scheduled = posts.filter((p) => p.status === 'SCHEDULED');
  const published = posts.filter((p) => p.status === 'PUBLISHED');
  const pending = posts.filter((p) => ['NEEDS_REVIEW', 'APPROVED'].includes(p.status));
  const failed = posts.filter((p) => p.status === 'FAILED');
  const aiGenerated = posts.filter((p) => p.ai_reasoning || p.status !== 'DRAFT');

  const stats = [
    { label: 'Posts this month', value: thisMonth.length, icon: CalendarDays, color: 'text-blue-600' },
    { label: 'Scheduled', value: scheduled.length, icon: Clock3, color: 'text-amber-600' },
    { label: 'Published', value: published.length, icon: CheckCircle2, color: 'text-green-600' },
    { label: 'Pending approval', value: pending.length, icon: AlertTriangle, color: 'text-orange-600' },
    { label: 'Failed', value: failed.length, icon: AlertTriangle, color: 'text-red-600' },
    { label: 'AI-generated', value: pct(aiGenerated.length, posts.length), icon: Sparkles, color: 'text-violet-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">{company.name}</p>
        </div>
        <Link to="/studio" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90">
          + New content
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Publishing success rate">
          <SuccessRate published={published.length} failed={failed.length} />
        </ChartCard>
        <ChartCard title="Recent posts">
          {posts.length === 0 ? (
            <EmptyState title="No posts yet" description="Generate your first content in the Content Studio." />
          ) : (
            <ul className="divide-y">
              {posts.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                  <span className="truncate pr-3">{p.hook || p.topic || 'Untitled'}</span>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

function pct(a: number, b: number) { return b === 0 ? '0%' : `${Math.round((a / b) * 100)}%`; }

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <h3 className="mb-3 flex items-center gap-2 font-semibold"><TrendingUp size={16} className="text-primary" /> {title}</h3>
      {children}
    </div>
  );
}

function SuccessRate({ published, failed }: { published: number; failed: number }) {
  const total = published + failed;
  const rate = total === 0 ? 100 : Math.round((published / total) * 100);
  return (
    <div className="flex flex-col items-center gap-2 py-4">
      <div className="text-4xl font-bold text-green-600">{rate}%</div>
      <div className="text-sm text-muted-foreground">{published} published · {failed} failed</div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-green-500" style={{ width: `${rate}%` }} />
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PUBLISHED: 'bg-green-100 text-green-700',
    SCHEDULED: 'bg-blue-100 text-blue-700',
    APPROVED: 'bg-emerald-100 text-emerald-700',
    NEEDS_REVIEW: 'bg-orange-100 text-orange-700',
    FAILED: 'bg-red-100 text-red-700',
    DRAFT: 'bg-gray-100 text-gray-600',
  };
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>{status.replace('_', ' ')}</span>;
}

function Loading() {
  return <div className="flex h-64 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;
}