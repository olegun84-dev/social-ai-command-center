import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, addMonths } from 'date-fns';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { listPosts } from '@/services/posts.service';
import { StatusBadge } from '@/pages/DashboardPage';
import { cn } from '@/lib/utils';

export function CalendarPage() {
  const { company } = useActiveCompany();
  const [cursor, setCursor] = useState(new Date());

  const { data: posts = [] } = useQuery({
    queryKey: ['posts', company?.id],
    queryFn: () => listPosts(company!.id).then((r) => r.data ?? []),
    enabled: !!company,
  });

  const days = useMemo(() => {
    const start = startOfMonth(cursor);
    const end = endOfMonth(cursor);
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const postsByDay = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const p of posts) {
      if (!p.scheduled_at) continue;
      const key = format(new Date(p.scheduled_at), 'yyyy-MM-dd');
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return map;
  }, [posts]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Content Calendar</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setCursor((c) => addMonths(c, -1))} className="rounded-lg border p-2 hover:bg-muted"><ChevronLeft size={16} /></button>
          <span className="min-w-[140px] text-center font-semibold">{format(cursor, 'MMMM yyyy')}</span>
          <button onClick={() => setCursor((c) => addMonths(c, 1))} className="rounded-lg border p-2 hover:bg-muted"><ChevronRight size={16} /></button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="grid grid-cols-7 border-b text-center text-xs font-semibold uppercase text-muted-foreground">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-2">{d}</div>)}
        </div>
        <div className="grid grid-cols-7">
          {Array.from({ length: days[0]?.getDay() ?? 0 }).map((_, i) => (
            <div key={`b${i}`} className="min-h-[90px] border-b border-r bg-muted/20" />
          ))}
          {days.map((day) => {
            const key = format(day, 'yyyy-MM-dd');
            const dayPosts = postsByDay.get(key) ?? [];
            return (
              <div key={key} className={cn('min-h-[90px] border-b border-r p-1.5', !isSameMonth(day, cursor) && 'opacity-40')}>
                <div className="text-xs font-medium text-muted-foreground">{format(day, 'd')}</div>
                <div className="mt-1 space-y-1">
                  {dayPosts.slice(0, 3).map((p) => (
                    <div key={p.id} className="truncate rounded bg-primary/10 px-1.5 py-0.5 text-[11px] text-primary" title={p.hook || p.caption || ''}>
                      {format(new Date(p.scheduled_at!), 'HH:mm')} · {p.hook || p.topic || 'Post'}
                    </div>
                  ))}
                  {dayPosts.length > 3 && <div className="text-[10px] text-muted-foreground">+{dayPosts.length - 3} more</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <h3 className="mb-3 font-semibold">Upcoming posts</h3>
        {posts.filter((p) => p.scheduled_at).length === 0 ? (
          <p className="text-sm text-muted-foreground">No scheduled posts yet.</p>
        ) : (
          <ul className="divide-y">
            {posts.filter((p) => p.scheduled_at).slice(0, 10).map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground">{format(new Date(p.scheduled_at!), 'MMM d, HH:mm')}</span>
                  <span className="truncate">{p.hook || p.topic || 'Untitled'}</span>
                </div>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}