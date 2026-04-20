import React, { useState } from 'react';
import { createReminder } from '../utils/api';

export default function ReminderModal({ medicineName, onClose }) {
  const [form, setForm] = useState({ medicineName: medicineName || '', frequency: 'daily', durationDays: 7, notes: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    if (!form.medicineName.trim()) { setError('Please enter a medicine name'); return; }
    setLoading(true);
    setError('');
    try {
      await createReminder({ ...form, durationDays: Number(form.durationDays) });
      setSuccess(true);
      setTimeout(onClose, 1500);
    } catch (e) {
      setError(e.message || 'Failed to save reminder');
    }
    setLoading(false);
  };

  const inp = { width: '100%', padding: '9px 12px', border: '1px solid #d0d5dd', borderRadius: 8, fontSize: 13, outline: 'none', marginBottom: 14, fontFamily: 'Inter, sans-serif', boxSizing: 'border-box', background: '#fff', color: '#1a1a2e' };
  const lbl = { fontSize: 12, fontWeight: 500, color: '#344054', marginBottom: 5, display: 'block' };

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 14, padding: 28, width: '100%', maxWidth: 400, boxShadow: '0 8px 40px rgba(0,0,0,0.18)', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#1a1a2e', marginBottom: 4 }}>Set refill reminder ⏰</div>
        <div style={{ fontSize: 13, color: '#667085', marginBottom: 22 }}>Get reminded before you run out</div>

        {success && <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#16a34a', marginBottom: 16 }}>Reminder set successfully!</div>}
        {error && <div style={{ background: '#fef3f2', border: '1px solid #fecdca', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#d92d20', marginBottom: 16 }}>{error}</div>}

        <label style={lbl}>Medicine name</label>
        <input style={inp} value={form.medicineName} onChange={update('medicineName')} placeholder="e.g. Metformin 500mg" />

        <label style={lbl}>Frequency</label>
        <select style={{ ...inp, cursor: 'pointer' }} value={form.frequency} onChange={update('frequency')}>
          <option value="daily">Once daily</option>
          <option value="twice_daily">Twice daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>

        <label style={lbl}>Duration (days)</label>
        <input style={inp} type="number" min={1} max={365} value={form.durationDays} onChange={update('durationDays')} />

        <label style={lbl}>Notes (optional)</label>
        <input style={inp} value={form.notes} onChange={update('notes')} placeholder="e.g. Take after meals" />

        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '9px', background: '#fff', border: '1px solid #d0d5dd', borderRadius: 8, fontSize: 13, color: '#344054', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Cancel</button>
          <button onClick={handleSave} disabled={loading} style={{ flex: 1, padding: '9px', background: loading ? '#93b4f5' : '#1a6ef0', border: 'none', borderRadius: 8, fontSize: 13, color: '#fff', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'Inter, sans-serif' }}>
            {loading ? 'Saving...' : 'Set reminder'}
          </button>
        </div>
      </div>
    </div>
  );
}
