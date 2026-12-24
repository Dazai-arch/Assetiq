import { useEffect, useState } from 'react';
import api, { errorText, STATUSES } from '../api.js';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/dashboard').then((r) => setData(r.data)).catch((e) => setError(errorText(e)));
  }, []);
  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading…</p>;
  return (
    <>
      <div className="cards">
        <div className="box"><h2>{data.total}</h2>Total</div>
        {STATUSES.map((s) => <div className="box" key={s}><h2>{data.counts[s]}</h2>{s}</div>)}
      </div>
      <h3>Recent assets</h3>
      {data.recent.length === 0 && <p>No assets yet.</p>}
      <ul>{data.recent.map((a) => <li key={a._id}>{a.assetTag}: {a.assetName} ({a.status})</li>)}</ul>
    </>
  );
}
