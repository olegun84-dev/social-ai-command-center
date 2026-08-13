import type { LucideIcon } from 'lucide-react';

export function StatCard({ label, value, icon: Icon, color }: {
  label: string; value: number | string; icon: LucideIcon; color: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon size={18} className={color} />
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
    </div>
  );
}