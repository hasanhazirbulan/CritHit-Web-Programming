import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

function decodeToken(token) {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    if (decoded.exp * 1000 < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const decoded = decodeToken(token);
    if (!decoded) { localStorage.removeItem('token'); return null; }
    return { id: decoded.id, username: decoded.username, isAdmin: decoded.isAdmin === true };
  });

  function login(userData, token) {
    localStorage.setItem('token', token);
    const decoded = decodeToken(token);
    setUser({
      id: decoded?.id ?? userData.id,
      username: decoded?.username ?? userData.username,
      email: userData.email,
      isAdmin: decoded?.isAdmin === true,
    });
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
