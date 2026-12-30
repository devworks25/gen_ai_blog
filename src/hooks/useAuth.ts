import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/** Read who is signed in, from any component. */
export function useAuth() {
  const authContext = useContext(AuthContext);
  if (authContext === null) {
    throw new Error('useAuth only works inside <AuthProvider>.');
  }
  return authContext;
}
