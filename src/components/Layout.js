import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f5f6fa', fontFamily: 'Inter, sans-serif' }}>
      {/* Sidebar */}
      <div style={{ width: 240, background: '#fff', borderRight: '1px solid #eaecf0', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid #eaecf0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, background: '#1a6ef0', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>💊</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a2e' }}>medKhoj</div>
              <div style={{ fontSize: 11, color: '#667085', marginTop: 1 }}>Smart medicine assistant</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#98a2b3', textTransform: 'uppercase', letterSpacing: '0.6px', padding: '0 12px', marginBottom: 6 }}>Menu</div>
          {[
            { to: '/chat', icon: '💬', label: 'Medicine chat' },
            { to: '/dashboard', icon: '📊', label: 'Dashboard' },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 8, fontSize: 13,
                color: isActive ? '#1a6ef0' : '#344054',
                background: isActive ? '#eff6ff' : 'transparent',
                marginBottom: 2, textDecoration: 'none', fontWeight: 500,
                transition: 'all 0.15s',
              })}
            >
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Savings */}
        <div style={{ margin: '8px 12px', padding: 14, background: '#f0f9ff', borderRadius: 10, border: '1px solid #bae6fd' }}>
          <div style={{ fontSize: 11, color: '#0369a1', marginBottom: 4, fontWeight: 500 }}>Total saved</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#0c4a6e' }}>₹{Math.round(user?.totalSavings || 0)}</div>
          <div style={{ fontSize: 11, color: '#0369a1', marginTop: 2 }}>This account</div>
        </div>

        {/* User */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid #eaecf0', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: '#1a6ef0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 600, flexShrink: 0 }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#667085', fontSize: 12, cursor: 'pointer', padding: '4px 6px', borderRadius: 6, flexShrink: 0 }}>
            Sign out
          </button>
        </div>
      </div>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </main>
    </div>
  );
}
