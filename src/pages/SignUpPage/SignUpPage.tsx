import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/apiClient';
import { createAccount, startSignIn } from '../../services/authService';
import type { SignUpInputInterface } from '../../types/auth.types';
import { validateSignUp, type SignUpErrorsType } from '../../utils/validateSignUp';
import styles from './SignUpPage.module.scss';

interface SignUpFieldInterface {
  name: keyof SignUpInputInterface;
  label: string;
  type: string;
  autoComplete: string;
  maxLength: number;
}

const EMPTY_FORM: SignUpInputInterface = {
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  confirm_password: '',
};

// All fields look the same, so we describe them here and create them in a loop below.
const FORM_FIELDS: SignUpFieldInterface[] = [
  {
    name: 'first_name',
    label: 'First name',
    type: 'text',
    autoComplete: 'given-name',
    maxLength: 50,
  },
  {
    name: 'last_name',
    label: 'Last name',
    type: 'text',
    autoComplete: 'family-name',
    maxLength: 50,
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    maxLength: 100,
  },
  {
    name: 'password',
    label: 'Password, at least 8 characters',
    type: 'password',
    autoComplete: 'new-password',
    maxLength: 72,
  },
  {
    name: 'confirm_password',
    label: 'Repeat the password',
    type: 'password',
    autoComplete: 'new-password',
    maxLength: 72,
  },
];

/** New users create their account here. Post moderators get their account from the blog's owner. */
export function SignUpPage() {
  const { session } = useAuth();

  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<SignUpErrorsType>({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [newEmail, setNewEmail] = useState('');

  // One function for all fields: the name of the field decides which value changes.
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({ ...currentValues, [name]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    // Spaces can be part of a password, so the passwords stay as they were typed.
    const signUpInput: SignUpInputInterface = {
      ...formValues,
      first_name: formValues.first_name.trim(),
      last_name: formValues.last_name.trim(),
      email: formValues.email.trim(),
    };

    const newFieldErrors = validateSignUp(signUpInput);
    setFieldErrors(newFieldErrors);
    if (Object.keys(newFieldErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    try {
      await createAccount(signUpInput);
      setNewEmail(signUpInput.email);
      // Don't keep the password in memory longer than needed.
      setFormValues(EMPTY_FORM);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  // Someone who is signed in already has an account. This also leads home after the first login.
  if (session) {
    return <Navigate to="/" replace />;
  }

  if (newEmail) {
    return (
      <div className={styles.page}>
        <title>Sign up | GEN AI Blog</title>
        <h1>Welcome!</h1>
        <StatusMessage type="success">
          Your account for {newEmail} is ready. Sign in with your new password.
        </StatusMessage>
        <button type="button" className={styles.mainButton} onClick={() => startSignIn('user')}>
          User Login
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <title>Sign up | GEN AI Blog</title>
      <h1>Sign up</h1>
      <p className={styles.hint}>With an account, you can write posts and comments.</p>

      {/* noValidate turns off the browser's own messages, because we show ours. */}
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {FORM_FIELDS.map((field) => (
          <div key={field.name}>
            <label htmlFor={field.name}>{field.label}</label>
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              maxLength={field.maxLength}
              value={formValues[field.name]}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors[field.name])}
              aria-describedby={`${field.name}-error`}
            />
            <p id={`${field.name}-error`} className={styles.fieldError}>
              {fieldErrors[field.name]}
            </p>
          </div>
        ))}
        <button type="submit" className={styles.mainButton} disabled={isSaving}>
          {isSaving ? 'Creating your account…' : 'Create account'}
        </button>
      </form>

      {errorMessage && <StatusMessage type="error">{errorMessage}</StatusMessage>}
    </div>
  );
}
