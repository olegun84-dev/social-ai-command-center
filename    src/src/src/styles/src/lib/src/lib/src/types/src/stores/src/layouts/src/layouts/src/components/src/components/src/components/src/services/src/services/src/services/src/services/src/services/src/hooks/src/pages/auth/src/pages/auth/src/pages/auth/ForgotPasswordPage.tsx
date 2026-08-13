import { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordReset } from '@/services/auth.service';
import { Field } from './LoginPage';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setMsg(''); setError('');
    const res = await sendPasswordReset(email);
    setLoading(false);
    res.success ? setMsg(res.message) : setError(res.message);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold">Reset password</h2>
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {msg && <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{msg}</div>}
      <Field label="Email" type="email" value={email} onChange={setEmail} required />
      <button disabled={loading} className="w-full rounded-lg bg-primary py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-50">
        {loading ? 'Sending...' : 'Send reset link'}
      </button>
      <div className="text-center text-sm">
        <Link to="/login" className="text-primary">Back to sign in</Link>
      </div>
    </form>
  );
}