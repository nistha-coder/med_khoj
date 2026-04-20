import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Please fill all fields'); return; }
    if (mode === 'register' && !form.name) { setError('Please enter your name'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password);
      }
      navigate('/chat');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #d0d5dd', borderRadius: 8, fontSize: 14, color: '#1a1a2e', outline: 'none', marginBottom: 14, fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' };
  const labelStyle = { fontSize: 13, fontWeight: 500, color: '#344054', marginBottom: 5, display: 'block' };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f6fa', padding: 20, fontFamily: 'Inter, sans-serif' }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: '40px 36px', width: '100%', maxWidth: 420, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '1px solid #eaecf0' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>💊</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#1a1a2e', marginBottom: 6 }}>medKhoj</div>
          <div style={{ fontSize: 13, color: '#667085' }}>Find cheaper medicine alternatives instantly</div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', border: '1px solid #eaecf0', borderRadius: 8, overflow: 'hidden', marginBottom: 24 }}>
          {['login', 'register'].map((m) => (
            <button key={m} onClick={() => { setMode(m); setError(''); setForm({ name: '', email: '', password: '' }); }}
              style={{ flex: 1, padding: '9px', fontSize: 13, fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'Inter, sans-serif', background: mode === m ? '#1a6ef0' : '#fff', color: mode === m ? '#fff' : '#667085' }}>
              {m === 'login' ? 'Sign in' : 'Sign up'}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: '#fef3f2', border: '1px solid #fecdca', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#d92d20', marginBottom: 16 }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} autoComplete="off">
          {mode === 'register' && (
            <>
              <label style={labelStyle}>Full name</label>
              <input style={inputStyle} placeholder="Your name" value={form.name} onChange={update('name')} autoFocus />
            </>
          )}
          <label style={labelStyle}>Email address</label>
          <input style={inputStyle} type="email" placeholder="you@example.com" value={form.email} onChange={update('email')} autoFocus={mode === 'login'} />
          <label style={labelStyle}>Password</label>
          <input style={inputStyle} type="password" placeholder={mode === 'register' ? 'Min 6 characters' : 'Your password'} value={form.password} onChange={update('password')} />

          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '11px', background: loading ? '#93b4f5' : '#1a6ef0', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'Inter, sans-serif', marginTop: 4 }}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        {/* Features */}
        <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid #eaecf0' }}>
          {[
            { icon: '🔍', text: 'Same composition, cheaper price — verified' },
            { icon: '💰', text: 'Track every rupee you save' },
            { icon: '⏰', text: 'Never miss a refill with reminders' },
          ].map((f, i) => (
            <div key={i} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', marginBottom: 9 }}>
              <span style={{ fontSize: 14 }}>{f.icon}</span>
              <span style={{ fontSize: 12, color: '#667085', lineHeight: 1.5 }}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
