import { Link } from 'react-router';
import styles from './NotFoundPage.module.scss';

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <title>Page not found | GEN AI Blog</title>
      <h1>This page doesn’t exist</h1>
      <p>
        The address may be mistyped. <Link to="/">See the latest posts</Link>
      </p>
    </div>
  );
}
