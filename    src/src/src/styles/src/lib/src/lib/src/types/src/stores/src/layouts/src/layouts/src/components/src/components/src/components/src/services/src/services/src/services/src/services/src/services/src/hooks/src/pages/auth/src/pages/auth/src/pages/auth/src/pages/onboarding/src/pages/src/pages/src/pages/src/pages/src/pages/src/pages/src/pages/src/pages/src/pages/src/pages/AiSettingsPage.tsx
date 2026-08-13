import { useQuery } from '@tanstack/react-query';
import { Settings2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { EmptyState } from '@/components/EmptyState';

export function AiSettingsPage() {
  const { data: templates = [] } = useQuery({
    queryKey: ['ai_templates'],
    queryFn: async () => {
      const { data } = await supabase.from('ai_prompt_templates').select('*').order('agent_type').order('version', { ascending: false });
      return data ?? [];
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings2 className="text-primary" size={22} />
        <h1 className="text-2xl font-bold">AI Settings & Prompt Templates</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Edit agent prompts here. Each change creates a new version; the active version is used by the orchestrator.
      </p>
      {templates.length === 0 ? (
        <EmptyState title="No custom templates yet" description="The system uses built-in defaults until you add custom prompts." />
      ) : (
        <div className="space-y-3">
          {templates.map((t: any) => (
            <div key={t.id} className="rounded-xl border bg-card p-4">
              <div className="flex items-center justify-between">
                <div className="font-medium">{t.name}</div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded-full bg-muted px-2 py-0.5">{t.agent_type}</span>
                  <span>v{t.version}</span>
                  {t.active && <span className="rounded-full bg-green-100 px-2 py-0.5 text-green-700">active</span>}
                </div>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{t.prompt}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}