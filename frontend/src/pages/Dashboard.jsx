import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bot, CheckCircle2, Clock, Ticket } from 'lucide-react';
import api from '../api/client.js';

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <Icon className="h-5 w-5 text-slate-400" />
      </div>
      <p className="mt-3 text-3xl font-bold">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tickets').then((res) => setTickets(res.data.tickets)).finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    return {
      total: tickets.length,
      open: tickets.filter((ticket) => ticket.status === 'open').length,
      critical: tickets.filter((ticket) => ticket.priority === 'critical').length,
      resolved: tickets.filter((ticket) => ticket.status === 'resolved' || ticket.status === 'closed').length
    };
  }, [tickets]);

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Support Operations Dashboard</h1>
          <p className="mt-2 text-slate-400">Track tickets, real-time updates, and AI-assisted support workflows.</p>
        </div>
        <Link to="/tickets/new" className="btn-primary">Create Ticket</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Total tickets" value={stats.total} icon={Ticket} />
        <Stat label="Open" value={stats.open} icon={Clock} />
        <Stat label="Critical" value={stats.critical} icon={AlertTriangle} />
        <Stat label="Resolved" value={stats.resolved} icon={CheckCircle2} />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Tickets</h2>
            <Link to="/tickets" className="text-sm text-indigo-300">View all</Link>
          </div>
          {loading ? <p className="text-slate-400">Loading...</p> : null}
          <div className="space-y-3">
            {tickets.slice(0, 6).map((ticket) => (
              <Link key={ticket._id} to={`/tickets/${ticket._id}`} className="block rounded-2xl border border-slate-800 bg-slate-950 p-4 hover:border-indigo-500">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{ticket.title}</p>
                    <p className="mt-1 line-clamp-1 text-sm text-slate-400">{ticket.description}</p>
                  </div>
                  <span className="badge">{ticket.priority}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="mb-4 flex items-center gap-2">
            <Bot className="h-5 w-5 text-indigo-300" />
            <h2 className="text-xl font-semibold">AI Features</h2>
          </div>
          <div className="space-y-3 text-sm text-slate-300">
            <p>Auto-classifies tickets by priority, category, sentiment, confidence, and tags.</p>
            <p>Summarizes long support conversations into concise engineering-ready notes.</p>
            <p>Drafts customer replies using relevant knowledge base articles as context.</p>
            <p>Runs with a mock provider by default, or can connect to OpenAI/Claude-style APIs through environment variables.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
