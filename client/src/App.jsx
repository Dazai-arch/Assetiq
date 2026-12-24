import { useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Assets from './pages/Assets.jsx';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem('token')));
  const [page, setPage] = useState('dashboard');
  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;
  const logout = () => { localStorage.removeItem('token'); setLoggedIn(false); };
  return (
    <>
      <nav>
        <strong>AssetIQ Lite</strong>
        <button onClick={() => setPage('dashboard')}>Dashboard</button>
        <button onClick={() => setPage('assets')}>Assets</button>
        <button onClick={logout}>Logout</button>
      </nav>
      <main>{page === 'dashboard' ? <Dashboard /> : <Assets />}</main>
    </>
  );
}
