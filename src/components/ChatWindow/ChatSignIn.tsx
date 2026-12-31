import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { startSignIn } from '../../services/authService';
import { rememberOpenChat } from '../../services/chatAgentService';
import styles from './ChatWindow.module.scss';

/** The chat button for visitors and post moderators. It explains who can use the chat. */
export function ChatSignIn() {
  const { adminSession } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  function handleSignIn() {
    rememberOpenChat();
    startSignIn('user');
  }

  if (!isOpen) {
    return (
      <button type="button" className={styles.openButton} onClick={() => setIsOpen(true)}>
        Ask the assistant
      </button>
    );
  }

  return (
    <section className={styles.signIn} aria-label="Assistant">
      <h2>Assistant</h2>
      <p>
        {adminSession
          ? 'Post moderators can’t use the assistant. Sign out at the top, then use User Login.'
          : 'Please sign in to use the assistant. It can write posts, add comments and delete your own posts.'}
      </p>
      <div className={styles.buttons}>
        <button type="button" onClick={() => setIsOpen(false)}>
          Close
        </button>
        {!adminSession && (
          <button type="button" className={styles.approve} onClick={handleSignIn}>
            User Login
          </button>
        )}
      </div>
    </section>
  );
}
