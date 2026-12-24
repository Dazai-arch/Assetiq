import { useState } from 'react';
import api, { errorText } from '../api.js';
import { Brand } from '../Icons.jsx';

const SCREENS = {
  login: { title: 'Log in', fields: ['email', 'password'] },
  register: { title: 'Create account', fields: ['name', 'email', 'password'] },
  forgot: { title: 'Forgot password', fields: ['email'], button: 'Get reset link' },
  reset: { title: 'Set a new password', fields: ['password'], button: 'Save password' },
};
const LABELS = { name: 'Name', email: 'Email', password: 'Password' };

export default function Auth({ view, go, toggle, token, onLogin }) {
  const [message, setMessage] = useState({ text: '', ok: false });
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const screen = SCREENS[view];
  const open = (next) => {
    setMessage({ text: '', ok: false });
    if (view === 'reset') window.history.replaceState({}, '', '/');
    go(next);
  };

  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${view}`, view === 'reset' ? { ...body, token } : body);
      if (view === 'login') { localStorage.setItem('token', data.token); onLogin(); }
      else setMessage({ text: data.message, ok: true });
    } catch (err) { setMessage({ text: errorText(err), ok: false }); }
    finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <div className="side">
        <Brand />
        <div>
          <h1>Your equipment, accounted for</h1>
          <p>Know what you own, who has it and what needs repair.</p>
        </div>
        <small>Passwords are stored hashed.</small>
      </div>
      <div className="pane">
      <div className="row top">
        <button className="ghost" onClick={() => open('home')}>Home</button>
        {toggle}
      </div>
      <form className="box" key={view} onSubmit={submit}>
        <h2>{screen.title}</h2>
        {screen.fields.map((f) => (
          <label key={f}>{LABELS[f]}
            <input name={f} required type={f === 'name' ? 'text' : f === 'password' && show ? 'text' : f}
              minLength={f === 'password' && view !== 'login' ? 8 : undefined} />
          </label>
        ))}
        {screen.fields.includes('password') && (
          <label className="check"><input type="checkbox" checked={show} onChange={() => setShow(!show)} />Show password</label>
        )}
        {message.text && <p className={message.ok ? 'ok' : 'error'} role="status">{message.text}</p>}
        <button disabled={busy}>{screen.button || screen.title}</button>
        {view === 'login' && <>
          <button type="button" className="link" onClick={() => open('forgot')}>Forgot password?</button>
          <button type="button" className="link" onClick={() => open('register')}>Create an account</button>
        </>}
        {view !== 'login' && <button type="button" className="link" onClick={() => open('login')}>Back to log in</button>}
      </form>
      </div>
    </div>
  );
}
