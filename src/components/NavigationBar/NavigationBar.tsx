import { Link, NavLink } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { startSignIn } from '../../services/authService';
import type { LoginRoleType } from '../../types/auth.types';
import styles from './NavigationBar.module.scss';

const ROLE_NAMES: Record<LoginRoleType, string> = {
  user: 'User',
  agent: 'Agent',
  admin: 'Post Moderator',
};

export function NavigationBar() {
  const { session, adminSession, signOut } = useAuth();

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.blogName}>
        {/* The name follows the icon, so the empty alt keeps screen readers from reading it twice. */}
        <img src="/favicon.svg" alt="" width="32" height="32" />
        GEN AI Blog
      </Link>
      <nav className={styles.links} aria-label="Main">
        {/* NavLink marks the link of the current page. "end" stops "/" from matching every page. */}
        <NavLink to="/" end>
          Home
        </NavLink>
        {!adminSession && <NavLink to="/posts/new">Write a post</NavLink>}
        {session && (
          <NavLink to="/manage-posts">{adminSession ? 'Posts to approve' : 'My posts'}</NavLink>
        )}
        {adminSession && <NavLink to="/comments">Comments to approve</NavLink>}
        {session ? (
          <button type="button" onClick={signOut}>
            Sign out ({ROLE_NAMES[session.role]})
          </button>
        ) : (
          <>
            <NavLink to="/signup">Sign up</NavLink>
            <button type="button" onClick={() => startSignIn('user')}>
              User Login
            </button>
            <button type="button" onClick={() => startSignIn('agent')}>
              Agent Login
            </button>
            <button type="button" onClick={() => startSignIn('admin')}>
              Post Moderator Login
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
