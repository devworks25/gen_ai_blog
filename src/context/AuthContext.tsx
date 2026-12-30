import { createContext, useState, type ReactNode } from 'react';
import { clearSession, loadSession, saveSession } from '../services/authService';
import type { SessionInterface } from '../types/auth.types';

interface AuthContextInterface {
  /** The signed-in person, from any login. null means that nobody is signed in. */
  session: SessionInterface | null;
  /** The same session, but only for a user or an agent. Both write posts and comments. */
  userSession: SessionInterface | null;
  /** The same session, but only for a post moderator, who approves them. */
  adminSession: SessionInterface | null;
  signIn: (newSession: SessionInterface) => void;
  signOut: () => void;
}

// A context shares the session with every component, without passing it through props.
export const AuthContext = createContext<AuthContextInterface | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(loadSession);
  const userSession = session !== null && session.role !== 'admin' ? session : null;
  const adminSession = session?.role === 'admin' ? session : null;

  function signIn(newSession: SessionInterface) {
    saveSession(newSession);
    setSession(newSession);
  }

  function signOut() {
    clearSession();
    setSession(null);
  }

  return (
    <AuthContext value={{ session, userSession, adminSession, signIn, signOut }}>
      {children}
    </AuthContext>
  );
}
