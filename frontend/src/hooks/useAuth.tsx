import { useState, createContext, useContext, ReactNode } from 'react';
import { apiUrl } from '@/lib/api';

interface User {
  id: string;
  email: string;
  fullName?: string;
}

interface Session {
  token: string;
}

interface AuthState {
  user: User | null;
  session: Session | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getInitialAuthState(): AuthState {
  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');

  if (!token || !userData) {
    return { user: null, session: null };
  }

  try {
    const user = JSON.parse(userData) as User;
    if (typeof user.id !== 'string' || typeof user.email !== 'string') {
      return { user: null, session: null };
    }

    return { user, session: { token } };
  } catch {
    return { user: null, session: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [{ user, session }, setAuthState] = useState(getInitialAuthState);
  const loading = false;

  const readJson = async (res: Response) => {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const res = await fetch(apiUrl('/api/auth/signup'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fullName }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        return { error: new Error(data?.message || 'Signup failed') };
      }
      if (!data?.token) {
        return { error: new Error('Signup failed') };
      }
      const nextUser = data.user ?? { id: 'unknown', email, fullName };
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(nextUser));
      setAuthState({ session: { token: data.token }, user: nextUser });
      return { error: null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err : new Error(String(err)) };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        return { error: new Error(data?.message || 'Login failed') };
      }
      if (!data?.token) {
        return { error: new Error('Login failed') };
      }
      const nextUser = data.user ?? { id: 'unknown', email };
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(nextUser));
      setAuthState({ session: { token: data.token }, user: nextUser });
      return { error: null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err : new Error(String(err)) };
    }
  };

  const signOut = async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthState({ session: null, user: null });
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
