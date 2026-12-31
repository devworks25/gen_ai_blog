import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/apiClient';
import { finishSignIn, startSignIn, takeReturnPath } from '../../services/authService';
import type { LoginRoleType } from '../../types/auth.types';
import styles from './SignInCallbackPage.module.scss';

const PAGE_TITLES: Record<LoginRoleType, string> = {
  user: 'User Login',
  agent: 'Agent Login',
  admin: 'Post Moderator Login',
};

interface SignInCallbackPageProps {
  loginRole: LoginRoleType;
}

/** Okta sends people back to this page, with a one-time code in the address. */
export function SignInCallbackPage({ loginRole }: SignInCallbackPageProps) {
  const { search } = useLocation();
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState('');
  const hasStarted = useRef(false);

  useEffect(() => {
    // React's StrictMode runs effects twice during development, but the code works only once.
    if (hasStarted.current) {
      return;
    }
    hasStarted.current = true;

    finishSignIn(loginRole, search)
      .then((newSession) => {
        signIn(newSession);
        // "replace" removes the used code from the browser's history.
        return navigate(takeReturnPath(), { replace: true });
      })
      .catch((error: unknown) => setErrorMessage(getErrorMessage(error)));
  }, [loginRole, search, signIn, navigate]);

  return (
    <div className={styles.page}>
      <title>Sign in | GEN AI Blog</title>
      <h1>{PAGE_TITLES[loginRole]}</h1>
      {errorMessage ? (
        <>
          <StatusMessage type="error">{errorMessage}</StatusMessage>
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => startSignIn(loginRole)}
          >
            Try again
          </button>
        </>
      ) : (
        <StatusMessage type="loading">Signing you in…</StatusMessage>
      )}
    </div>
  );
}
