import { useState } from 'react';
import api, { errorText } from '../api.js';

export default function Login({ onLogin }) {
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', Object.fromEntries(new FormData(e.target)));
      localStorage.setItem('token', data.token);
      onLogin();
    } catch (err) { setError(errorText(err)); }
  };
  return (
    <form className="box login" onSubmit={submit}>
      <h2>AssetIQ Lite</h2>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      {error && <p className="error">{error}</p>}
      <button>Log in</button>
    </form>
  );
}
