import { useEffect, useState } from 'react';
import api, { errorText, STATUSES } from '../api.js';

const COLORS = { Available: '#12a594', Assigned: '#3b82f6', Maintenance: '#f59e0b', Retired: '#8b8fa3' };

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([api.get('/dashboard'), api.get('/assets')])
      .then(([d, a]) => setData({ ...d.data, assets: a.data }))
      .catch((e) => setError(errorText(e)));
  }, []);
  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading…</p>;

  let end = 0;
  const slices = STATUSES.map((s) => {
    const start = end;
    end += data.total ? (data.counts[s] / data.total) * 100 : 0;
    return `${COLORS[s]} ${start}% ${end}%`;
  });
  const categories = Object.entries(data.assets.reduce((m, a) => ({ ...m, [a.category]: (m[a.category] || 0) + 1 }), {}));

  return (
    <>
      <div className="cards">
        <div className="box stat">Total assets<h2>{data.total}</h2></div>
        {STATUSES.map((s) => (
          <div className="box stat" key={s} style={{ borderTopColor: COLORS[s] }}>{s}<h2>{data.counts[s]}</h2></div>
        ))}
      </div>
      <div className="panels">
        <div className="box">
          <h3>By status</h3>
          <div className="donut" style={{ background: data.total ? `conic-gradient(${slices})` : 'var(--line)' }} />
          {STATUSES.map((s) => <p key={s}><i style={{ background: COLORS[s] }} />{s}: {data.counts[s]}</p>)}
        </div>
        <div className="box">
          <h3>By category</h3>
          {categories.length === 0 && <p>Add an asset to see categories.</p>}
          {categories.map(([name, count]) => (
            <label key={name}>{name}: {count}<progress value={count} max={data.total} /></label>
          ))}
        </div>
      </div>
      <div className="box scroll">
        <h3>Recently added</h3>
        <table><tbody>
          {data.recent.map((a) => (
            <tr key={a._id}><td>{a.assetTag}</td><td>{a.assetName}</td><td>{a.category}</td><td>{a.status}</td></tr>
          ))}
        </tbody></table>
      </div>
    </>
  );
}
