import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signIn } from '@/services/auth.service';
import { useAuth } from '@/stores/auth';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { init } = useAuth();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    const res = await signIn(email, password);
    setLoading(false);
    if (!res.success) { setError(res.message); return; }
    await init();
    navigate('/dashboard');
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold">Sign in</h2>
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <Field label="Email" type="email" value={email} onChange={setEmail} required />
      <Field label="Password" type="password" value={password} onChange={setPassword} required />
      <button disabled={loading} className="w-full rounded-lg bg-primary py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-50">
        {loading ? 'Signing in...' : 'Sign in'}
      </button>
      <div className="flex justify-between text-sm">
        <Link to="/forgot-password" className="text-primary">Forgot password?</Link>
        <Link to="/register" className="text-primary">Create account</Link>
      </div>
    </form>
  );
}

export function Field(props: {
  label: string; type?: string; value: string; onChange: (v: string) => void;
  required?: boolean; placeholder?: string; as?: 'input' | 'textarea';
}) {
  const { label, type = 'text', value, onChange, required, placeholder, as = 'input' } = props;
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {as === 'textarea' ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} required={required}
          placeholder={placeholder} rows={3}
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required}
          placeholder={placeholder}
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
      )}
    </label>
  );
}