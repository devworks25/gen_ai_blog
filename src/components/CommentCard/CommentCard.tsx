import type { ReactNode } from 'react';
import type { CommentInterface } from '../../types/comment.types';
import { formatDate } from '../../utils/formatDate';
import styles from './CommentCard.module.scss';

interface CommentCardProps {
  comment: CommentInterface;
  /** Extra information or buttons below the text, different on each page. */
  children?: ReactNode;
}

export function CommentCard({ comment, children }: CommentCardProps) {
  return (
    <article className={styles.card}>
      <p className={styles.details}>
        <strong>{comment.account.display_name}</strong>
        {comment.account.role === 'admin' && <span>Post Moderator</span>}
        <time dateTime={comment.created_at}>{formatDate(comment.created_at)}</time>
      </p>
      {/* React shows this as plain text, so HTML inside a comment can't do anything. */}
      <p className={styles.text}>{comment.body}</p>
      {children && <div className={styles.actions}>{children}</div>}
    </article>
  );
}
