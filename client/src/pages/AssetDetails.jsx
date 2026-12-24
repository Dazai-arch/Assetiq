import { useState } from 'react';
import api, { errorText } from '../api.js';

const date = (d) => (d ? new Date(d).toLocaleDateString() : '-');

export default function AssetDetails({ asset, onChange, onBack }) {
  const [error, setError] = useState('');
  const act = async (action, body) => {
    try {
      const { data } = await api.patch(`/assets/${asset._id}/${action}`, body);
      setError('');
      onChange(data);
    } catch (e) { setError(errorText(e)); }
  };
  const assign = (e) => {
    e.preventDefault();
    act('assign', Object.fromEntries(new FormData(e.target)));
  };
  return (
    <>
      <button onClick={onBack}>Back</button>
      <h2>{asset.assetName}</h2>
      <p>{asset.assetTag} | {asset.category} | Serial {asset.serialNumber} | Bought {date(asset.purchaseDate)}</p>
      <p>Status: <strong>{asset.status}</strong> {asset.assignedTo && `to ${asset.assignedTo} (${asset.department})`}</p>
      {asset.status === 'Available' && (
        <form className="row" onSubmit={assign}>
          <input name="assignedTo" placeholder="Employee" required />
          <input name="department" placeholder="Department" required />
          <button>Assign</button>
        </form>
      )}
      {asset.status === 'Assigned' && <button onClick={() => act('return')}>Return asset</button>}
      {error && <p className="error">{error}</p>}
      <h3>Assignment history</h3>
      {asset.history.length === 0 && <p>Never assigned.</p>}
      <ul>
        {asset.history.map((h) => (
          <li key={h._id}>{h.assignedTo} ({h.department}): {date(h.assignedAt)} to {h.returnedAt ? date(h.returnedAt) : 'now'}</li>
        ))}
      </ul>
    </>
  );
}
