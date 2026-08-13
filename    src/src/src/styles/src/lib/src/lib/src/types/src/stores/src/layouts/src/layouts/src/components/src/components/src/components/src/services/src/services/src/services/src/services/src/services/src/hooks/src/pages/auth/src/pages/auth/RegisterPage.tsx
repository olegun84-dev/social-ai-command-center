import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '@/services/auth.service';
import { Field } from './LoginPage';

export function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(''); setInfo('');
    const res = await signUp(email, password, fullName);
    setLoading(false);
    if (!res.success) { setError(res.message); return; }
    setInfo(res.message);
    setTimeout(() => navigate('/login'), 1500);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold">Create account</h2>
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {info && <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{info}</div>}
      <Field label="Full name" value={fullName} onChange={setFullName} required />
      <Field label="Email" type="email" value={email} onChange={setEmail} required />
      <Field label="Password" type="password" value={password} onChange={setPassword} required />
      <button disabled={loading} className="w-full rounded-lg bg-primary py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-50">
        {loading ? 'Creating...' : 'Create account'}
      </button>
      <div className="text-center text-sm">
        Already have an account? <Link to="/login" className="text-primary">Sign in</Link>
      </div>
    </form>
  );
}