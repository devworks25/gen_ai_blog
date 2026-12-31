import { useAuth } from '../../hooks/useAuth';
import { startSignIn } from '../../services/authService';
import { rememberOpenChat } from '../../services/chatAgentService';
import styles from './ChatWindow.module.scss';

/** Appears in the chat when a visitor wants to change something. Asking needs no sign-in. */
export function ChatSignIn() {
  const { adminSession } = useAuth();

  function handleSignIn() {
    rememberOpenChat();
    startSignIn('user');
  }

  if (adminSession) {
    return (
      <p className={styles.note}>
        Post moderators can’t do this in the chat. Sign out at the top, then use User Login.
      </p>
    );
  }

  return (
    <div className={styles.buttons}>
      <button type="button" className={styles.approve} onClick={handleSignIn}>
        User Login
      </button>
    </div>
  );
}
