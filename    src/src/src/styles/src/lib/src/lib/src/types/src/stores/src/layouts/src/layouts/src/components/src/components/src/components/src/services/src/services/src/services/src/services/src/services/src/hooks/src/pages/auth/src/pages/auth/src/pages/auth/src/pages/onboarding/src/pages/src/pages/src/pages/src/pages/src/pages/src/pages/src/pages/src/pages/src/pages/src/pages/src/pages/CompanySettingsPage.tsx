import { useEffect, useState } from 'react';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { supabase } from '@/lib/supabase';
import { Field } from '@/pages/auth/LoginPage';
import type { BrandSettings } from '@/types/database';

const VOICES = ['Friendly', 'Professional', 'Energetic', 'Humorous', 'Educational'];

export function CompanySettingsPage() {
  const { company } = useActiveCompany();
  const [form, setForm] = useState<Partial<BrandSettings>>({});
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!company) return;
    (async () => {
      const { data } = await supabase.from('brand_settings').select('*').eq('company_id', company.id).maybeSingle();
      if (data) setForm(data);
      setLoading(false);
    })();
  }, [company]);

  if (!company || loading) return <div className="p-8 text-center text-muted-foreground">Loading...</div>;

  const toggleVoice = (v: string) => {
    const cur = form.brand_voice ?? [];
    setForm({ ...form, brand_voice: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };

  const save = async () => {
    const { error } = await supabase.from('brand_settings').update(form).eq('company_id', company.id);
    setSaved(!error);
    setTimeout(() => setSaved(false), 2000);
  };

  const setField = (k: keyof BrandSettings, v: any) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Company Settings</h1>
        <p className="text-sm text-muted-foreground">{company.name}</p>
      </div>

      <div className="space-y-4 rounded-xl border bg-card p-6">
        <Field label="Company description" as="textarea" value={form.description ?? ''} onChange={(v) => setField('description', v)} />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Industry" value={form.industry ?? ''} onChange={(v) => setField('industry', v)} />
          <Field label="Location" value={form.location ?? ''} onChange={(v) => setField('location', v)} />
          <Field label="Website" value={form.website ?? ''} onChange={(v) => setField('website', v)} />
          <Field label="Email" value={form.email ?? ''} onChange={(v) => setField('email', v)} />
          <Field label="Phone" value={form.phone ?? ''} onChange={(v) => setField('phone', v)} />
          <Field label="Primary market" value={form.primary_market ?? ''} onChange={(v) => setField('primary_market', v)} />
          <Field label="Preferred language" value={form.preferred_language ?? ''} onChange={(v) => setField('preferred_language', v)} />
        </div>
        <Field label="Target audience" as="textarea" value={form.target_audience ?? ''} onChange={(v) => setField('target_audience', v)} />
        <Field label="Brand personality" value={form.brand_personality ?? ''} onChange={(v) => setField('brand_personality', v)} />

        <div>
          <span className="mb-2 block text-sm font-medium">Brand voice (multiple)</span>
          <div className="flex flex-wrap gap-2">
            {VOICES.map((v) => (
              <button key={v} onClick={() => toggleVoice(v)}
                className={`rounded-full px-3 py-1.5 text-sm ${form.brand_voice?.includes(v) ? 'bg-primary text-white' : 'border'}`}>
                {v}
              </button>
            ))}
          </div>
        </div>

        <Field label="Unique selling proposition" as="textarea" value={form.usp ?? ''} onChange={(v) => setField('usp', v)} />
        <Field label="Forbidden topics (comma separated)" value={(form.forbidden_topics ?? []).join(', ')}
          onChange={(v) => setField('forbidden_topics', v.split(',').map((s) => s.trim()).filter(Boolean))} />
        <Field label="Preferred CTA" value={form.preferred_cta ?? ''} onChange={(v) => setField('preferred_cta', v)} />
        <Field label="Preferred hashtags (comma separated)" value={(form.preferred_hashtags ?? []).join(', ')}
          onChange={(v) => setField('preferred_hashtags', v.split(',').map((s) => s.trim()).filter(Boolean))} />

        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <div className="font-medium">Auto publish</div>
            <div className="text-sm text-muted-foreground">Let the scheduler publish approved posts automatically. Off by default.</div>
          </div>
          <button onClick={() => setField('auto_publish', !form.auto_publish)}
            className={`h-6 w-11 rounded-full transition-colors ${form.auto_publish ? 'bg-primary' : 'bg-muted'}`}>
            <div className={`h-5 w-5 rounded-full bg-white transition-transform ${form.auto_publish ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>

        <button onClick={save} className="rounded-lg bg-primary px-6 py-2.5 font-medium text-white hover:opacity-90">
          {saved ? 'Saved ✓' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}