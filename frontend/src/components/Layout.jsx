import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrainCircuit, LogOut, PlusCircle, Ticket, BookOpen, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

function linkClass({ isActive }) {
  return `flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${
    isActive ? 'bg-indigo-500 text-white' : 'text-slate-300 hover:bg-slate-800'
  }`;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-slate-800 bg-slate-950 p-5 md:block">
        <Link to="/dashboard" className="mb-8 flex items-center gap-3">
          <div className="rounded-2xl bg-indigo-500 p-3">
            <BrainCircuit className="h-6 w-6" />
          </div>
          <div>
            <p className="text-lg font-bold">AI SupportHub</p>
            <p className="text-xs text-slate-400">MERN + LLM support desk</p>
          </div>
        </Link>

        <nav className="space-y-2">
          <NavLink to="/dashboard" className={linkClass}>
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </NavLink>
          <NavLink to="/tickets" className={linkClass}>
            <Ticket className="h-4 w-4" /> Tickets
          </NavLink>
          <NavLink to="/tickets/new" className={linkClass}>
            <PlusCircle className="h-4 w-4" /> New Ticket
          </NavLink>
          <NavLink to="/kb" className={linkClass}>
            <BookOpen className="h-4 w-4" /> Knowledge Base
          </NavLink>
        </nav>

        <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm font-semibold">{user?.name}</p>
          <p className="text-xs text-slate-400">{user?.email}</p>
          <p className="mt-2 inline-flex rounded-full bg-slate-800 px-2 py-1 text-xs text-slate-300">{user?.role}</p>
          <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 px-3 py-2 text-sm hover:bg-slate-700" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      <main className="md:pl-72">
        <div className="mx-auto max-w-6xl p-5 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
