import { useState, useCallback } from 'react';

import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored && localStorage.getItem('token') ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const loading = false;

  const login = useCallback((token, username, role, userId) => {
    localStorage.setItem('token', token);
    const u = { username, role, userId };
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
