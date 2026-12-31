import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { useAuth } from '../../hooks/useAuth';
import { startSignIn } from '../../services/authService';
import { showSignUpForm } from '../../services/oktaFormService';
import styles from './SignUpPage.module.scss';

/** New users create their account in Okta's form, so the blog never sees their password. */
export function SignUpPage() {
  const { session } = useAuth();
  const isSignedIn = session !== null;
  const formContainer = useRef<HTMLDivElement>(null);
  const [formStatus, setFormStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    if (isSignedIn || !formContainer.current) {
      return;
    }
    return showSignUpForm(
      formContainer.current,
      () => setFormStatus('ready'),
      () => setFormStatus('failed'),
    );
  }, [isSignedIn]);

  // Someone who is signed in already has an account. This also leads home after the first login.
  if (isSignedIn) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className={styles.page}>
      <title>Sign up | GEN AI Blog</title>
      <h1>Sign up</h1>
      <p className={styles.hint}>With an account, you can write posts and comments.</p>

      {formStatus === 'loading' && <StatusMessage type="loading">Loading the form…</StatusMessage>}
      {formStatus === 'failed' && (
        <StatusMessage type="error">The form can't be shown here right now.</StatusMessage>
      )}
      {/* Okta's form fills this element. React must not put anything into it. */}
      <div ref={formContainer} className={styles.form} hidden={formStatus === 'failed'} />

      <p className={styles.hint}>
        Does the form not work? Choose “Sign up” on Okta's own page instead.
      </p>
      <button type="button" className={styles.otherButton} onClick={() => startSignIn('user')}>
        Open Okta's page
      </button>
    </div>
  );
}
