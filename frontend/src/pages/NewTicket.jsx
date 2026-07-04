import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';

export default function NewTicket() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: 'general'
  });

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const res = await api.post('/tickets', form);
      navigate(`/tickets/${res.data.ticket._id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not create ticket');
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Create Ticket</h1>
      <p className="mt-2 text-slate-400">Create a support issue and run AI classification from the detail page.</p>

      {error ? <div className="mt-5 rounded-xl border border-red-900 bg-red-950/50 p-3 text-sm text-red-200">{error}</div> : null}

      <form className="card mt-6 space-y-4" onSubmit={submit}>
        <input className="input" value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="Ticket title" />
        <textarea className="input min-h-44" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Describe the problem, impact, errors, and timeline..." />
        <div className="grid gap-4 md:grid-cols-2">
          <select className="input" value={form.priority} onChange={(e) => update('priority', e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
          <input className="input" value={form.category} onChange={(e) => update('category', e.target.value)} placeholder="Category" />
        </div>
        <button className="btn-primary">Create Ticket</button>
      </form>
    </div>
  );
}
