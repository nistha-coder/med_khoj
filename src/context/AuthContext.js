import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const USERS_KEY = 'medkhoj_users';
const SESSION_KEY = 'medkhoj_session';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, restore session from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.email) {
          setUser(parsed);
        }
      }
    } catch (e) {
      localStorage.removeItem(SESSION_KEY);
    }
    setLoading(false);
  }, []);

  // Register: store new user in users list, create session
  const register = async (name, email, password) => {
    const users = getUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = { name, email, password, totalSavings: 0, createdAt: new Date().toISOString() };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const session = { name, email, totalSavings: 0 };
    setUser(session);
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  };

  // Login: validate against stored users, create session
  const login = async (email, password) => {
    const users = getUsers();
    const match = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!match) {
      throw new Error('Invalid email or password.');
    }
    const session = { name: match.name, email: match.email, totalSavings: match.totalSavings || 0 };
    setUser(session);
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  };

  // Logout: clear session only (keep users list)
  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  // Update savings amount in session and user record
  const updateSavings = (amount) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, totalSavings: (prev.totalSavings || 0) + amount };
      localStorage.setItem(SESSION_KEY, JSON.stringify(updated));

      // Also update persistent user record
      const users = getUsers();
      const idx = users.findIndex((u) => u.email.toLowerCase() === prev.email.toLowerCase());
      if (idx !== -1) {
        users[idx].totalSavings = updated.totalSavings;
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
      }
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateSavings, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

function getUsers() {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
