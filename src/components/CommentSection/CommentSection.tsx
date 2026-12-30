import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/apiClient';
import { startSignIn } from '../../services/authService';
import {
  createComment,
  deleteComment,
  fetchCommentsOfPost,
  fetchOwnAccountId,
} from '../../services/commentService';
import type { CommentInterface } from '../../types/comment.types';
import { CommentCard } from '../CommentCard/CommentCard';
import { StatusMessage } from '../StatusMessage/StatusMessage';
import styles from './CommentSection.module.scss';

const COMMENT_MAX_LENGTH = 2000;

/** The comments below a post. What people can do here depends on how they signed in. */
export function CommentSection({ postSlug }: { postSlug: string }) {
  const { session, userSession, adminSession } = useAuth();
  const userToken = userSession?.accessToken;

  // null means that the comments aren't loaded yet. An empty list means that there are none.
  const [comments, setComments] = useState<CommentInterface[] | null>(null);
  const [ownAccountId, setOwnAccountId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [commentIdToDelete, setCommentIdToDelete] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchCommentsOfPost(postSlug)
      .then(setComments)
      .catch((error: unknown) => setErrorMessage(getErrorMessage(error)));
  }, [postSlug]);

  // Find out who is signed in, to show "Delete" only on their own comments.
  useEffect(() => {
    if (!userToken) {
      return;
    }
    fetchOwnAccountId(userToken)
      .then(setOwnAccountId)
      .catch((error: unknown) => setErrorMessage(getErrorMessage(error)));
  }, [userToken]);

  /** Run one change, and show the message it returns, or its error. */
  async function saveChange(change: () => Promise<string>) {
    setIsSaving(true);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      setSuccessMessage(await change());
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedText = commentText.trim();
    if (!session) {
      return;
    }
    if (trimmedText === '') {
      setSuccessMessage('');
      setErrorMessage('Write a comment first.');
      return;
    }
    await saveChange(async () => {
      const newComment = await createComment(postSlug, trimmedText, session.accessToken);
      setCommentText('');
      if (newComment.is_hidden) {
        return 'Thank you! Your comment appears here once a post moderator approves it.';
      }
      setComments((current) => [...(current ?? []), newComment]);
      return 'Your comment is published.';
    });
  }

  async function handleDelete(commentId: number) {
    if (!session) {
      return;
    }
    await saveChange(async () => {
      await deleteComment(commentId, session);
      setComments((current) => current?.filter((comment) => comment.id !== commentId) ?? null);
      return 'The comment was deleted.';
    });
    setCommentIdToDelete(null);
  }

  /** The buttons below one comment, or nothing for people who can't delete it. */
  function renderActions(commentId: number, authorId: number) {
    const isOwnComment = userSession !== null && authorId === ownAccountId;
    if (!isOwnComment && !adminSession) {
      return null;
    }
    if (commentIdToDelete !== commentId) {
      return (
        <button type="button" onClick={() => setCommentIdToDelete(commentId)}>
          Delete
        </button>
      );
    }
    // Deleting can't be undone, so we ask once more.
    return (
      <>
        <span>Delete this comment for good?</span>
        <button type="button" disabled={isSaving} onClick={() => handleDelete(commentId)}>
          Yes, delete it
        </button>
        <button type="button" onClick={() => setCommentIdToDelete(null)}>
          Keep it
        </button>
      </>
    );
  }

  return (
    <section className={styles.section} aria-labelledby="comments-title">
      <h2 id="comments-title">Comments</h2>

      {!comments && !errorMessage && (
        <StatusMessage type="loading">Loading comments…</StatusMessage>
      )}
      {comments?.length === 0 && <StatusMessage type="empty">No comments yet.</StatusMessage>}
      {comments?.map((comment) => (
        <CommentCard key={comment.id} comment={comment}>
          {renderActions(comment.id, comment.account.id)}
        </CommentCard>
      ))}

      {successMessage && <StatusMessage type="success">{successMessage}</StatusMessage>}
      {errorMessage && <StatusMessage type="error">{errorMessage}</StatusMessage>}

      {session ? (
        <form className={styles.form} onSubmit={handleSubmit}>
          <label htmlFor="comment">
            {adminSession ? 'Answer as post moderator' : 'Write a comment'}
          </label>
          <textarea
            id="comment"
            rows={4}
            maxLength={COMMENT_MAX_LENGTH}
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
          />
          <button type="submit" disabled={isSaving}>
            {isSaving ? 'Sending…' : 'Send comment'}
          </button>
        </form>
      ) : (
        <div className={styles.form}>
          <p>Sign in to write a comment.</p>
          <button type="button" onClick={() => startSignIn('user')}>
            User Login
          </button>
        </div>
      )}
    </section>
  );
}
