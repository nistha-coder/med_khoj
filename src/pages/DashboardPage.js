import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getSavings, getReminders, deleteReminder } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ReminderModal from '../components/ReminderModal';

const freqLabels = { daily: 'Daily', twice_daily: 'Twice daily', weekly: 'Weekly', monthly: 'Monthly' };
const freqColors = {
  daily: { bg: '#f0fdf4', color: '#16a34a' },
  twice_daily: { bg: '#eff6ff', color: '#1a6ef0' },
  weekly: { bg: '#fefce8', color: '#ca8a04' },
  monthly: { bg: '#fdf4ff', color: '#9333ea' },
};

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: '16px 18px', border: '1px solid #eaecf0' }}>
      <div style={{ fontSize: 12, color: '#667085', marginBottom: 6, fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: color || '#1a1a2e' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: '#98a2b3', marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [savings, setSavings] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [total, setTotal] = useState(0);
  const [reminders, setReminders] = useState([]);
  const [loadingS, setLoadingS] = useState(true);
  const [loadingR, setLoadingR] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const loadSavings = () => {
    setLoadingS(true);
    getSavings()
      .then(({ data }) => { setSavings(data.data || []); setMonthly(data.monthly || []); setTotal(data.total || 0); })
      .catch(() => {})
      .finally(() => setLoadingS(false));
  };

  const loadReminders = () => {
    setLoadingR(true);
    getReminders()
      .then(({ data }) => setReminders(data.data || []))
      .catch(() => {})
      .finally(() => setLoadingR(false));
  };

  useEffect(() => { loadSavings(); loadReminders(); }, []);

  const handleDelete = async (id) => {
    try { await deleteReminder(id); setReminders((prev) => prev.filter((r) => r._id !== id)); }
    catch (e) { console.error(e); }
  };

  const handleModalClose = () => { setShowModal(false); loadReminders(); };

  const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const daysLeft = (r) => {
    const end = new Date(r.startDate || r.createdAt);
    end.setDate(end.getDate() + (r.durationDays || 0));
    const diff = Math.ceil((end - Date.now()) / 86400000);
    return diff > 0 ? `${diff} days left` : 'Completed';
  };

  const avgSave = savings.length > 0 ? Math.round(total / savings.length) : 0;

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24, background: '#f5f6fa', fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: '#1a1a2e' }}>Dashboard</div>
        <div style={{ fontSize: 13, color: '#667085', marginTop: 3 }}>Your savings and reminders at a glance</div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px,1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard label="Total saved" value={`₹${Math.round(user?.totalSavings || total)}`} sub="Since joining" color="#16a34a" />
        <StatCard label="Comparisons done" value={savings.length} sub="Medicines compared" />
        <StatCard label="Active reminders" value={reminders.length} sub="Medicines tracked" />
        <StatCard label="Avg saving / switch" value={`₹${avgSave}`} sub="Per medicine switch" color="#16a34a" />
      </div>

      {/* Chart */}
      {monthly.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #eaecf0', marginBottom: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a2e', marginBottom: 18 }}>Monthly savings (₹)</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthly} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f2f4f7" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#667085', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#667085', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8, border: '1px solid #eaecf0' }} formatter={(v) => [`₹${v}`, 'Saved']} />
              <Bar dataKey="amount" fill="#1a6ef0" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Savings history */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #eaecf0', marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a2e', marginBottom: 18 }}>Savings history</div>
        {loadingS ? (
          <div style={{ fontSize: 13, color: '#98a2b3', textAlign: 'center', padding: '24px 0' }}>Loading...</div>
        ) : savings.length === 0 ? (
          <div style={{ fontSize: 13, color: '#98a2b3', textAlign: 'center', padding: '24px 0' }}>No savings yet. Start comparing medicines in the chat!</div>
        ) : (
          savings.slice(0, 15).map((sv) => (
            <div key={sv._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f2f4f7' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e' }}>{sv.originalMedicine}</div>
                <div style={{ fontSize: 12, color: '#667085', marginTop: 2 }}>→ {sv.chosenAlternative}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#16a34a' }}>+₹{Math.round(sv.amountSaved)}</div>
                <div style={{ fontSize: 11, color: '#98a2b3', marginTop: 2 }}>{fmtDate(sv.createdAt)}</div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reminders */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #eaecf0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a2e' }}>Refill reminders</div>
          <button onClick={() => setShowModal(true)}
            style={{ fontSize: 12, padding: '6px 14px', background: '#1a6ef0', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
            + Add reminder
          </button>
        </div>
        {loadingR ? (
          <div style={{ fontSize: 13, color: '#98a2b3', textAlign: 'center', padding: '24px 0' }}>Loading...</div>
        ) : reminders.length === 0 ? (
          <div style={{ fontSize: 13, color: '#98a2b3', textAlign: 'center', padding: '24px 0' }}>No reminders yet. Add one to never miss a refill!</div>
        ) : (
          reminders.map((r) => {
            const fc = freqColors[r.frequency] || freqColors.daily;
            return (
              <div key={r._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f2f4f7' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e' }}>{r.medicineName}</div>
                  <div style={{ fontSize: 12, color: '#667085', marginTop: 3, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, padding: '2px 8px', background: fc.bg, color: fc.color, borderRadius: 20, fontWeight: 500 }}>{freqLabels[r.frequency] || r.frequency}</span>
                    · {daysLeft(r)}{r.notes ? ` · ${r.notes}` : ''}
                  </div>
                </div>
                <button onClick={() => handleDelete(r._id)}
                  style={{ fontSize: 12, color: '#d92d20', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px' }}>
                  Remove
                </button>
              </div>
            );
          })
        )}
      </div>

      {showModal && <ReminderModal medicineName="" onClose={handleModalClose} />}
    </div>
  );
}
