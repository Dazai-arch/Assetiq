import { useCallback, useEffect, useState } from 'react';
import api, { errorText, STATUSES } from '../api.js';
import AssetForm from './AssetForm.jsx';
import AssetDetails from './AssetDetails.jsx';

export default function Assets() {
  const [assets, setAssets] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', status: '' });
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get('/assets', { params: filters })
      .then((r) => { setAssets(r.data); setError(''); })
      .catch((e) => setError(errorText(e)));
  }, [filters]);
  useEffect(load, [load]);

  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const remove = async (asset) => {
    if (!window.confirm(`Delete ${asset.assetName}?`)) return;
    try { await api.delete(`/assets/${asset._id}`); load(); }
    catch (e) { setError(errorText(e)); }
  };

  if (selected)
    return <AssetDetails asset={selected} onChange={setSelected} onBack={() => { setSelected(null); load(); }} />;

  return (
    <>
      <div className="row">
        <input name="search" placeholder="Search by name" value={filters.search} onChange={change} />
        <input name="category" placeholder="Category (exact)" value={filters.category} onChange={change} />
        <select name="status" value={filters.status} onChange={change}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button onClick={() => setEditing({})}>Add asset</button>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="scroll">
        <table>
          <thead><tr><th>Tag</th><th>Name</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a._id}>
                <td>{a.assetTag}</td><td>{a.assetName}</td><td>{a.category}</td><td>{a.status}</td>
                <td>
                  <button onClick={() => setSelected(a)}>View</button>
                  <button onClick={() => setEditing(a)}>Edit</button>
                  <button onClick={() => remove(a)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {assets.length === 0 && <p>No assets found.</p>}
      {editing && <AssetForm asset={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </>
  );
}
