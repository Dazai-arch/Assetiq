import { useState } from 'react';
import api, { errorText, STATUSES } from '../api.js';

const FIELDS = { assetName: 'Asset name', assetTag: 'Asset tag', category: 'Category', serialNumber: 'Serial number' };

export default function AssetForm({ asset, onClose, onSaved }) {
  const [error, setError] = useState('');
  const assigned = asset.status === 'Assigned';
  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      if (asset._id) await api.put(`/assets/${asset._id}`, body);
      else await api.post('/assets', { ...body, purchaseDate: body.purchaseDate || undefined });
      onSaved();
    } catch (err) { setError(errorText(err)); }
  };
  return (
    <div className="overlay">
      <form className="box modal" onSubmit={submit}>
        <h3>{asset._id ? 'Edit' : 'Add'} asset</h3>
        {Object.entries(FIELDS).map(([name, label]) => (
          <label key={name}>{label}<input name={name} defaultValue={asset[name]} required /></label>
        ))}
        <label>Purchase date
          <input name="purchaseDate" type="date" max={new Date().toLocaleDateString('en-CA')}
            defaultValue={asset.purchaseDate?.slice(0, 10)} />
        </label>
        {!assigned && (
          <label>Status
            <select name="status" defaultValue={asset.status || 'Available'}>
              {STATUSES.filter((s) => s !== 'Assigned').map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <div className="row"><button>Save</button><button type="button" onClick={onClose}>Cancel</button></div>
      </form>
    </div>
  );
}
