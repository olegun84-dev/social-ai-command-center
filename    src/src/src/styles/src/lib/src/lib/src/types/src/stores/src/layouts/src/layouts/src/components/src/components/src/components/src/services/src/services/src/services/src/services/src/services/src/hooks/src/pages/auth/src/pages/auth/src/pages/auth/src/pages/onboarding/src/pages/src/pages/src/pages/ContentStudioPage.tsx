import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Wand2, RefreshCw, Loader2 } from 'lucide-react';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { runAgent } from '@/services/ai.service';
import { createPost } from '@/services/posts.service';
import { Field } from '@/pages/auth/LoginPage';
import { supabase } from '@/lib/supabase';

export function ContentStudioPage() {
  const { company } = useActiveCompany();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    topic: '', product: '', pillar: '', platform: 'instagram', campaign: '',
    tone: 'Friendly', objective: 'Engagement', audience: '', date: '',
    cta: '', instructions: '',
  });
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState('');
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const { data: pillars = [] } = useQuery({
    queryKey: ['pillars', company?.id],
    queryFn: async () => {
      const { data } = await supabase.from('content_pillars').select('*').eq('company_id', company!.id).eq('active', true);
      return data ?? [];
    },
    enabled: !!company,
  });

  const generate = useMutation({
    mutationFn: () => runAgent(company!.id, 'copywriter', {
      ...form, task: 'generate_social_post',
    }),
    onSuccess: (res) => {
      if (!res.success) { setError(res.message); return; }
      setError('');
      setResult(res.data);
    },
    onError: (e: Error) => setError(e.message),
  });

  const saveAsDraft = useMutation({
    mutationFn: () => createPost(company!.id, {
      topic: form.topic, hook: result?.hook, caption: result?.caption,
      cta: result?.cta, hashtags: result?.hashtags ?? [],
      creative_concept: result?.creative_concept, visual_direction: result?.visual_direction,
      video_idea: result?.video_idea, ai_reasoning: result?.reasoning,
      qa_score: result?.qa?.score, qa_status: result?.qa?.status, qa_report: result?.qa,
      status: 'AI_GENERATED', tone: form.tone, objective: form.objective,
      target_audience: form.audience, scheduled_at: form.date || null,
      pillar_id: form.pillar || null,
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['posts', company?.id] }); },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Content Studio</h1>
        <p className="text-sm text-muted-foreground">Generate on-brand content with your AI agents.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px,1fr]">
        <div className="space-y-4 rounded-xl border bg-card p-5">
          <Field label="Topic" value={form.topic} onChange={(v) => set('topic', v)} placeholder="e.g. New summer collection" />
          <Field label="Product (optional)" value={form.product} onChange={(v) => set('product', v)} />
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Content pillar</span>
            <select value={form.pillar} onChange={(e) => set('pillar', e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2 text-sm">
              <option value="">Select pillar...</option>
              {pillars.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Platform</span>
            <select value={form.platform} onChange={(e) => set('platform', e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2 text-sm">
              {['instagram', 'facebook', 'tiktok', 'linkedin', 'x', 'youtube'].map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tone" value={form.tone} onChange={(v) => set('tone', v)} />
            <Field label="Objective" value={form.objective} onChange={(v) => set('objective', v)} />
          </div>
          <Field label="Target audience" value={form.audience} onChange={(v) => set('audience', v)} />
          <Field label="Date" type="date" value={form.date} onChange={(v) => set('date', v)} />
          <Field label="CTA (optional)" value={form.cta} onChange={(v) => set('cta', v)} />
          <Field label="Special instructions" as="textarea" value={form.instructions} onChange={(v) => set('instructions', v)} />

          <button
            onClick={() => generate.mutate()}
            disabled={generate.isPending || !company}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {generate.isPending ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
            GENERATE CONTENT
          </button>
          {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        </div>

        <div className="rounded-xl border bg-card p-5">
          {!result ? (
            <div className="flex h-full min-h-[300px] items-center justify-center text-sm text-muted-foreground">
              Generated content will appear here.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Result</h3>
                <div className="flex gap-2">
                  <button onClick={() => generate.mutate()} className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
                    <RefreshCw size={14} /> Regenerate
                  </button>
                  <button onClick={() => saveAsDraft.mutate()} disabled={saveAsDraft.isPending}
                    className="rounded-lg bg-primary px-3 py-1.5 text-sm text-white hover:opacity-90 disabled:opacity-50">
                    {saveAsDraft.isSuccess ? 'Saved ✓' : 'Save as draft'}
                  </button>
                </div>
              </div>
              <Block label="Hook" value={result.hook} />
              <Block label="Caption" value={result.caption} multiline />
              <Block label="CTA" value={result.cta} />
              <Block label="Hashtags" value={(result.hashtags ?? []).join(' ')} />
              <Block label="Creative concept" value={result.creative_concept} multiline />
              <Block label="Visual direction" value={result.visual_direction} multiline />
              {result.qa && (
                <div className="rounded-lg border p-3">
                  <div className="text-sm font-semibold">QA: {result.qa.status} · {result.qa.score}/100</div>
                  {result.qa.issues?.length > 0 && (
                    <ul className="mt-1 list-disc pl-5 text-xs text-muted-foreground">
                      {result.qa.issues.map((i: string, idx: number) => <li key={idx}>{i}</li>)}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Block({ label, value, multiline }: { label: string; value?: string; multiline?: boolean }) {
  if (!value) return null;
  return (
    <div>
      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={`rounded-lg bg-muted/60 p-3 text-sm ${multiline ? 'whitespace-pre-wrap' : ''}`}>{value}</div>
    </div>
  );
}