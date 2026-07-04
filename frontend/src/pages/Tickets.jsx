import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { useSocket } from '../context/SocketContext.jsx';

export default function Tickets() {
  const socket = useSocket();
  const [tickets, setTickets] = useState([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadTickets() {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (status) params.set('status', status);
    const res = await api.get(`/tickets?${params.toString()}`);
    setTickets(res.data.tickets);
    setLoading(false);
  }

  useEffect(() => {
    loadTickets();
  }, [status]);

  useEffect(() => {
    if (!socket) return;
    const onCreated = (ticket) => setTickets((prev) => [ticket, ...prev]);
    socket.on('ticket:created', onCreated);
    return () => socket.off('ticket:created', onCreated);
  }, [socket]);

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Tickets</h1>
          <p className="mt-2 text-slate-400">Search, filter, and open real-time ticket conversations.</p>
        </div>
        <Link to="/tickets/new" className="btn-primary">New Ticket</Link>
      </div>

      <div className="card mb-5 flex flex-col gap-3 md:flex-row">
        <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tickets..." />
        <select className="input md:w-56" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="waiting_customer">Waiting customer</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <button className="btn-secondary md:w-32" onClick={loadTickets}>Search</button>
      </div>

      {loading ? <p className="text-slate-400">Loading...</p> : null}
      <div className="space-y-3">
        {tickets.map((ticket) => (
          <Link key={ticket._id} to={`/tickets/${ticket._id}`} className="card block hover:border-indigo-500">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{ticket.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-400">{ticket.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="badge">{ticket.status}</span>
                  <span className="badge">{ticket.priority}</span>
                  <span className="badge">{ticket.category}</span>
                  {ticket.aiSentiment ? <span className="badge">AI: {ticket.aiSentiment}</span> : null}
                </div>
              </div>
              <p className="text-xs text-slate-500">{new Date(ticket.updatedAt).toLocaleString()}</p>
            </div>
          </Link>
        ))}
        {!loading && tickets.length === 0 ? <p className="text-slate-400">No tickets found.</p> : null}
      </div>
    </div>
  );
}
