import type { ReactNode } from 'react';
import styles from './StatusMessage.module.scss';

interface StatusMessageProps {
  type: 'loading' | 'error' | 'success' | 'empty';
  children: ReactNode;
}

/** The one look for loading, error, success and empty states on every page. */
export function StatusMessage({ type, children }: StatusMessageProps) {
  return (
    // Screen readers interrupt for an "alert" and wait for a pause with "status".
    <div className={`${styles.message} ${styles[type]}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
