import { createContext, useContext, useState, type ReactNode } from 'react';

type DemoUser = { id: string; email: string; user_metadata: { full_name: string }; app_metadata: { role: string } };
interface AuthValue {
  user: DemoUser | null; isAdmin: boolean; loading: boolean; fullName: string;
  login: (name: string, email: string, admin?: boolean) => void; logout: () => Promise<void>;
}
const AuthContext = createContext<AuthValue>({
  user: null, isAdmin: false, loading: false, fullName: '',
  login: () => {}, logout: async () => {},
});
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(() => {
    try { const raw = localStorage.getItem('demo-user'); return raw ? JSON.parse(raw) as DemoUser : null; }
    catch { return null; }
  });
  const login = (name: string, email: string, admin = false) => {
    const next: DemoUser = { id: admin ? 'demo-admin' : 'demo-patient', email, user_metadata: { full_name: name }, app_metadata: { role: admin ? 'admin' : 'patient' } };
    localStorage.setItem('demo-user', JSON.stringify(next)); setUser(next);
  };
  const logout = async () => { localStorage.removeItem('demo-user'); setUser(null); };
  return <AuthContext.Provider value={{ user, isAdmin: user?.app_metadata.role === 'admin', loading: false, fullName: user?.user_metadata.full_name ?? '', login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
