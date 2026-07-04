import { useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function KnowledgeBase() {
  const { user } = useAuth();
  const [articles, setArticles] = useState([]);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ title: '', body: '', tags: '' });
  const canWrite = user?.role === 'admin' || user?.role === 'agent';

  async function load() {
    const params = query ? `?q=${encodeURIComponent(query)}` : '';
    const res = await api.get(`/kb${params}`);
    setArticles(res.data.articles);
  }

  useEffect(() => {
    load();
  }, []);

  async function createArticle(event) {
    event.preventDefault();
    const payload = {
      title: form.title,
      body: form.body,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
    };
    await api.post('/kb', payload);
    setForm({ title: '', body: '', tags: '' });
    await load();
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Knowledge Base</h1>
        <p className="mt-2 text-slate-400">Articles are used as context for AI customer reply drafts.</p>
      </div>

      <div className="card mb-5 flex gap-3">
        <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles..." />
        <button className="btn-secondary" onClick={load}>Search</button>
      </div>

      {canWrite ? (
        <form className="card mb-5 space-y-4" onSubmit={createArticle}>
          <h2 className="text-xl font-semibold">Create Article</h2>
          <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Article title" />
          <textarea className="input min-h-32" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Article body" />
          <input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Tags, comma separated" />
          <button className="btn-primary">Save Article</button>
        </form>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {articles.map((article) => (
          <article key={article._id} className="card">
            <h2 className="text-lg font-semibold">{article.title}</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-400">{article.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(article.tags || []).map((tag) => <span key={tag} className="badge">{tag}</span>)}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
