import { useEffect, useState } from 'react';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Assets from './pages/Assets.jsx';
import { Icon, Brand } from './Icons.jsx';

const roleOf = (token) => {
  try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; }
  catch { return 'viewer'; }
};
const resetToken = new URLSearchParams(window.location.search).get('reset');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || (systemDark ? 'dark' : 'light'));
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [view, setView] = useState(resetToken ? 'reset' : 'home');
  const [page, setPage] = useState('Dashboard');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggle = (
    <button className="theme" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      <span key={theme}><Icon name={theme === 'dark' ? 'sun' : 'moon'} /></span>
    </button>
  );
  const logout = () => { localStorage.removeItem('token'); setToken(null); setView('home'); };

  if (!token || resetToken && view === 'reset') {
    return view === 'home'
      ? <Home go={setView} toggle={toggle} />
      : <Auth view={view} go={setView} toggle={toggle} token={resetToken}
          onLogin={() => { setToken(localStorage.getItem('token')); setPage('Dashboard'); }} />;
  }
  return (
    <div className={`shell ${roleOf(token)}`}>
      <aside>
        <Brand />
        {['Dashboard', 'Assets'].map((p) => (
          <button key={p} className={page === p ? 'nav active' : 'nav'} onClick={() => setPage(p)}><Icon name={p === 'Dashboard' ? 'grid' : 'box'} />{p}</button>
        ))}
        <span className="spacer" />
        {roleOf(token) !== 'admin' && <small>View-only account</small>}
        {toggle}
        <button className="ghost" onClick={logout}><Icon name="out" /> Log out</button>
      </aside>
      <main key={page}>
        <h1>{page}</h1>
        {page === 'Dashboard' ? <Dashboard /> : <Assets />}
      </main>
    </div>
  );
}
