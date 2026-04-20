import React, { useState } from 'react';
import { saveSaving } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function MedicineCard({ data, onAddReminder }) {
  const { user, updateSavings } = useAuth();
  const [selected, setSelected] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!data) return null;

  const alternatives = data.alternatives || [];
  const composition = data.composition || [];
  const prices = alternatives.map((a) => a.price || 0).filter((p) => p > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxSave = data.price > 0 ? Math.round(data.price - minPrice) : 0;

  const handleChoose = async () => {
    if (!selected) return;
    setSaving(true);
    setError('');
    try {
      const amountSaved = Math.max(0, Math.round((data.price || 0) - (selected.price || 0)));
      if (user) {
        await saveSaving({
          originalMedicine: data.name,
          chosenAlternative: selected.name,
          originalPrice: data.price,
          alternativePrice: selected.price,
          amountSaved,
        });
        updateSavings(amountSaved);
      }
      setSaved(true);
    } catch {
      setError('Could not record savings — but your choice is noted!');
    }
    setSaving(false);
  };

  const pill = (text, bg, color, border) => (
    <span style={{ fontSize: 11, padding: '3px 10px', background: bg, color, borderRadius: 20, fontWeight: 500, border: border || 'none', whiteSpace: 'nowrap' }}>{text}</span>
  );

  return (
    <div style={{ background: '#fff', border: '1px solid #e8edf2', borderRadius: 16, padding: '16px 18px', maxWidth: 400, width: '100%', fontFamily: 'Inter, sans-serif', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#1a1a2e', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{data.name}</div>
          <div style={{ fontSize: 12, color: '#8a94a6' }}>{data.manufacturer} · {data.quantity}</div>
        </div>
        {pill('Branded', '#eff6ff', '#1a6ef0')}
      </div>

      {/* ── Composition ── */}
      {composition.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#98a2b3', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 7 }}>Active composition</div>
          <div style={{ background: '#f8faff', borderRadius: 8, overflow: 'hidden', border: '1px solid #e8edf2' }}>
            {composition.map((c, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderBottom: i < composition.length - 1 ? '1px solid #eef1f6' : 'none', fontSize: 13 }}>
                <span style={{ color: '#344054', fontWeight: 500 }}>{c.ingredient}</span>
                <span style={{ color: '#1a6ef0', fontSize: 12, fontWeight: 600, background: '#eff6ff', padding: '2px 8px', borderRadius: 6 }}>{c.dosage}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Price ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div>
          <span style={{ fontSize: 20, fontWeight: 800, color: '#1a1a2e' }}>₹{data.price}</span>
          <span style={{ fontSize: 12, color: '#8a94a6', marginLeft: 4 }}>for {data.quantity}</span>
        </div>
        {maxSave > 0 && pill(`Save up to ₹${maxSave}`, '#f0fdf4', '#16a34a', '1px solid #bbf7d0')}
      </div>

      {/* ── Alternatives ── */}
      {alternatives.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#98a2b3', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 8 }}>
            Generic alternatives — identical composition
          </div>
          {alternatives.map((alt, i) => {
            const save = Math.round((data.price || 0) - (alt.price || 0));
            const pct = data.price > 0 ? Math.round((save / data.price) * 100) : 0;
            const isSel = selected?.name === alt.name;
            return (
              <div key={i} onClick={() => !saved && setSelected(alt)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '9px 12px', borderRadius: 10, marginBottom: 5,
                  border: `1.5px solid ${isSel ? '#4ade80' : '#eef1f6'}`,
                  background: isSel ? '#f0fdf4' : '#fafbfc',
                  cursor: saved ? 'default' : 'pointer',
                  transition: 'all 0.15s',
                  boxShadow: isSel ? '0 0 0 2px rgba(74,222,128,0.15)' : 'none',
                }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a2e', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {alt.name}
                    {i === 0 && <span style={{ fontSize: 9, padding: '2px 6px', background: '#fefce8', color: '#92400e', borderRadius: 4, fontWeight: 700, border: '1px solid #fde68a' }}>BEST VALUE</span>}
                  </div>
                  <div style={{ fontSize: 11, color: '#8a94a6', marginTop: 2 }}>{alt.manufacturer}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 10 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#16a34a' }}>₹{alt.price}</div>
                  <div style={{ fontSize: 11, color: '#16a34a', marginTop: 1 }}>{pct}% cheaper</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Explanation ── */}
      {data.explanation && (
        <div style={{ background: 'linear-gradient(135deg,#f0f7ff,#f8f9ff)', border: '1px solid #c7deff', borderRadius: 10, padding: '10px 14px', marginBottom: 14 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#1d4ed8', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>💡 What it treats</div>
          <div style={{ fontSize: 13, color: '#1e3a5f', lineHeight: 1.65 }}>{data.explanation}</div>
        </div>
      )}

      {/* ── Meta pills ── */}
      {(data.category || data.whenToTake || data.sideEffects) && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
          {data.category && pill(`📋 ${data.category}`, '#f2f4f7', '#344054')}
          {data.whenToTake && pill(`🕐 ${data.whenToTake}`, '#f2f4f7', '#344054')}
        </div>
      )}
      {data.sideEffects && (
        <div style={{ fontSize: 11, color: '#92400e', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, padding: '6px 12px', marginBottom: 14 }}>
          ⚠ {data.sideEffects}
        </div>
      )}

      {/* ── Error ── */}
      {error && <div style={{ fontSize: 12, color: '#b91c1c', marginBottom: 10, padding: '7px 12px', background: '#fef2f2', borderRadius: 8, border: '1px solid #fecaca' }}>{error}</div>}

      {/* ── Action ── */}
      {!saved ? (
        <>
          <button onClick={handleChoose} disabled={!selected || saving}
            style={{ width: '100%', padding: '11px', background: !selected || saving ? '#b8d0f8' : '#1a6ef0', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: !selected || saving ? 'not-allowed' : 'pointer', fontFamily: 'Inter, sans-serif', marginBottom: 7, transition: 'all 0.15s', letterSpacing: '0.2px' }}>
            {saving ? 'Saving...' : selected ? `✓ Choose ${selected.name} — save ₹${Math.round((data.price || 0) - (selected.price || 0))}` : 'Tap an alternative above to select'}
          </button>
          {onAddReminder && (
            <button onClick={() => onAddReminder(data.name)}
              style={{ width: '100%', padding: '9px', background: 'transparent', color: '#667085', border: '1px solid #e0e4ea', borderRadius: 10, fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif', transition: 'all 0.15s' }}>
              ⏰ Set refill reminder
            </button>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '11px', background: '#f0fdf4', color: '#15803d', borderRadius: 10, fontSize: 13, fontWeight: 600, border: '1.5px solid #86efac', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>✅</span>
          Saved! Chose {selected.name} — ₹{Math.round((data.price || 0) - (selected.price || 0))} saved!
        </div>
      )}
    </div>
  );
}
