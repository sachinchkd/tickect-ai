import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin'
  });

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Authentication failed');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-5">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-black/30">
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-2xl bg-indigo-500 p-3">
            <BrainCircuit className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">AI SupportHub</h1>
            <p className="text-sm text-slate-400">MERN + AI support workflow demo</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-950 p-1">
          <button className={`rounded-xl py-2 text-sm ${mode === 'login' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`} onClick={() => setMode('login')}>
            Login
          </button>
          <button className={`rounded-xl py-2 text-sm ${mode === 'register' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`} onClick={() => setMode('register')}>
            Register
          </button>
        </div>

        {error ? <div className="mb-4 rounded-xl border border-red-900 bg-red-950/50 p-3 text-sm text-red-200">{error}</div> : null}

        <form className="space-y-4" onSubmit={submit}>
          {mode === 'register' ? (
            <>
              <input className="input" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Full name" />
              <select className="input" value={form.role} onChange={(e) => update('role', e.target.value)}>
                <option value="admin">Admin</option>
                <option value="agent">Agent</option>
                <option value="customer">Customer</option>
              </select>
            </>
          ) : null}
          <input className="input" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="Email" type="email" />
          <input className="input" value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="Password" type="password" />
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>

        <div className="mt-6 rounded-2xl bg-slate-950 p-4 text-xs text-slate-400">
          Demo seed login: admin@example.com / password123
        </div>
      </div>
    </div>
  );
}
