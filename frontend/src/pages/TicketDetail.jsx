import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Bot, Send, Sparkles } from 'lucide-react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const socket = useSocket();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const canUseAgentAI = user?.role === 'admin' || user?.role === 'agent';

  async function load() {
    const res = await api.get(`/tickets/${id}`);
    setTicket(res.data.ticket);
    setComments(res.data.comments);
  }

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    socket.emit('ticket:subscribe', id);

    const onComment = (comment) => setComments((prev) => prev.some((item) => item._id === comment._id) ? prev : [...prev, comment]);
    const onTicket = (updatedTicket) => setTicket(updatedTicket);

    socket.on('comment:created', onComment);
    socket.on('ticket:updated', onTicket);

    return () => {
      socket.emit('ticket:unsubscribe', id);
      socket.off('comment:created', onComment);
      socket.off('ticket:updated', onTicket);
    };
  }, [socket, id]);

  async function addComment(event) {
    event.preventDefault();
    if (!body.trim()) return;
    const res = await api.post(`/tickets/${id}/comments`, { body });
    setComments((prev) => prev.some((item) => item._id === res.data.comment._id) ? prev : [...prev, res.data.comment]);
    setBody('');
  }

  async function updateTicket(payload) {
    const res = await api.patch(`/tickets/${id}`, payload);
    setTicket(res.data.ticket);
  }

  async function runAi(action) {
    setLoadingAi(true);
    setAiOutput('');
    try {
      const endpoint = `/ai/tickets/${id}/${action}`;
      const res = await api.post(endpoint, action === 'draft-reply' ? { tone: 'professional' } : {});
      if (action === 'classify') {
        setTicket(res.data.ticket);
        setAiOutput(JSON.stringify(res.data.ai, null, 2));
      }
      if (action === 'summarize') setAiOutput(res.data.summary);
      if (action === 'draft-reply') setAiOutput(res.data.reply);
    } catch (err) {
      setAiOutput(err.response?.data?.message || err.message || 'AI request failed');
    } finally {
      setLoadingAi(false);
    }
  }

  if (!ticket) return <p className="text-slate-400">Loading ticket...</p>;

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h1 className="text-3xl font-bold">{ticket.title}</h1>
          <p className="mt-2 max-w-3xl text-slate-400">{ticket.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="badge">{ticket.status}</span>
            <span className="badge">{ticket.priority}</span>
            <span className="badge">{ticket.category}</span>
            <span className="badge">sentiment: {ticket.aiSentiment}</span>
          </div>
        </div>
        <div className="card min-w-64 space-y-3">
          <select className="input" value={ticket.status} onChange={(e) => updateTicket({ status: e.target.value })}>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="waiting_customer">Waiting customer</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <select className="input" value={ticket.priority} onChange={(e) => updateTicket({ priority: e.target.value })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className="card">
            <h2 className="mb-4 text-xl font-semibold">Conversation</h2>
            <div className="space-y-3">
              {comments.map((comment) => (
                <div key={comment._id} className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">{comment.author?.name}</p>
                    <p className="text-xs text-slate-500">{new Date(comment.createdAt).toLocaleString()}</p>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-slate-300">{comment.body}</p>
                </div>
              ))}
              {comments.length === 0 ? <p className="text-sm text-slate-400">No comments yet.</p> : null}
            </div>

            <form className="mt-5 flex gap-3" onSubmit={addComment}>
              <input className="input" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a comment..." />
              <button className="btn-primary" title="Send">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card">
            <div className="mb-4 flex items-center gap-2">
              <Bot className="h-5 w-5 text-indigo-300" />
              <h2 className="text-xl font-semibold">AI Copilot</h2>
            </div>
            <div className="space-y-3">
              {canUseAgentAI ? (
                <button className="btn-secondary w-full justify-start gap-2" disabled={loadingAi} onClick={() => runAi('classify')}>
                  <Sparkles className="h-4 w-4" /> Classify ticket
                </button>
              ) : null}
              <button className="btn-secondary w-full justify-start gap-2" disabled={loadingAi} onClick={() => runAi('summarize')}>
                <Sparkles className="h-4 w-4" /> Summarize thread
              </button>
              {canUseAgentAI ? (
                <button className="btn-secondary w-full justify-start gap-2" disabled={loadingAi} onClick={() => runAi('draft-reply')}>
                  <Sparkles className="h-4 w-4" /> Draft customer reply
                </button>
              ) : null}
            </div>
            <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-2xl bg-slate-950 p-4 text-xs text-slate-300">
              {loadingAi ? 'Running AI workflow...' : aiOutput || ticket.aiSummary || 'AI output will appear here.'}
            </pre>
          </div>

          <div className="card">
            <h2 className="mb-3 text-lg font-semibold">AI Metadata</h2>
            <div className="space-y-2 text-sm text-slate-300">
              <p>Confidence: {Math.round((ticket.aiConfidence || 0) * 100)}%</p>
              <p>Tags: {(ticket.tags || []).join(', ') || 'No tags yet'}</p>
              <p>Created by: {ticket.createdBy?.name}</p>
              <p>Assigned to: {ticket.assignedTo?.name || 'Unassigned'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
