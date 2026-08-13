import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCompany } from '@/services/company.service';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { Field } from '@/pages/auth/LoginPage';
import { supabase } from '@/lib/supabase';

const DEFAULT_PILLARS = [
  { name: 'Education', percentage_target: 30, color: '#3b82f6' },
  { name: 'Product', percentage_target: 20, color: '#8b5cf6' },
  { name: 'Entertainment', percentage_target: 20, color: '#ec4899' },
  { name: 'Promotion', percentage_target: 15, color: '#f59e0b' },
  { name: 'Brand Story', percentage_target: 15, color: '#10b981' },
];

export function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [audience, setAudience] = useState('');
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setActiveCompany } = useActiveCompany();

  const next = async () => {
    setError('');
    if (step === 1) {
      if (!companyName.trim()) { setError('Company name is required.'); return; }
      const res = await createCompany(companyName.trim());
      if (!res.success || !res.data) { setError(res.message); return; }
      setCompanyId(res.data.id);
      setActiveCompany(res.data.id);
    }
    if (step === 2 && companyId) {
      await supabase.from('brand_settings').update({ industry, target_audience: audience }).eq('company_id', companyId);
    }
    if (step === 3 && companyId) {
      const rows = DEFAULT_PILLARS.map((p) => ({ ...p, company_id: companyId }));
      await supabase.from('content_pillars').insert(rows);
    }
    if (step === 4) { navigate('/dashboard'); return; }
    setStep((s) => s + 1);
  };

  return (
    <div className="mx-auto max-w-lg space-y-6 py-8">
      <div>
        <h1 className="text-2xl font-bold">Welcome! Let's set up your workspace.</h1>
        <p className="text-sm text-muted-foreground">Step {step} of 4</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all" style={{ width: `${(step / 4) * 100}%` }} />
        </div>
      </div>

      <div className="space-y-4 rounded-xl border bg-card p-6">
        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        {step === 1 && (
          <>
            <h2 className="font-semibold">Company information</h2>
            <Field label="Company name" value={companyName} onChange={setCompanyName} required />
          </>
        )}
        {step === 2 && (
          <>
            <h2 className="font-semibold">Brand identity</h2>
            <Field label="Industry" value={industry} onChange={setIndustry} />
            <Field label="Target audience" as="textarea" value={audience} onChange={setAudience} />
          </>
        )}
        {step === 3 && (
          <>
            <h2 className="font-semibold">Content pillars</h2>
            <p className="text-sm text-muted-foreground">We'll create a balanced starter set. You can edit these later.</p>
            <ul className="space-y-2 text-sm">
              {DEFAULT_PILLARS.map((p) => (
                <li key={p.name} className="flex items-center justify-between rounded-lg border px-3 py-2">
                  <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: p.color }} />{p.name}</span>
                  <span className="text-muted-foreground">{p.percentage_target}%</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {step === 4 && (
          <>
            <h2 className="font-semibold">You're all set!</h2>
            <p className="text-sm text-muted-foreground">
              Next: connect social accounts (DEMO mode works without them) and generate your first content plan in the Content Studio.
            </p>
          </>
        )}

        <button onClick={next} className="w-full rounded-lg bg-primary py-2.5 font-medium text-white hover:opacity-90">
          {step === 4 ? 'Go to dashboard' : 'Continue'}
        </button>
      </div>
    </div>
  );
}