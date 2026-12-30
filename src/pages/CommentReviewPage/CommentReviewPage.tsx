import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CommentCard } from '../../components/CommentCard/CommentCard';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/apiClient';
import { startSignIn } from '../../services/authService';
import { fetchBlogPostById } from '../../services/blogPostService';
import {
  approveComment,
  COMMENTS_PER_PAGE,
  deleteComment,
  fetchWaitingComments,
} from '../../services/commentService';
import type { SessionInterface } from '../../types/auth.types';
import type { BlogPostInterface } from '../../types/blogPost.types';
import type { ReviewCommentInterface } from '../../types/comment.types';
import styles from './CommentReviewPage.module.scss';

/** Post moderators approve or delete the comments that wait for them here. */
export function CommentReviewPage() {
  const { adminSession } = useAuth();
  const [searchParams] = useSearchParams();
  const pageNumber = Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1);

  const [comments, setComments] = useState<ReviewCommentInterface[] | null>(null);
  const [blogPosts, setBlogPosts] = useState<BlogPostInterface[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [commentIdToDelete, setCommentIdToDelete] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!adminSession) {
      return;
    }

    async function loadComments(session: SessionInterface) {
      try {
        const commentList = await fetchWaitingComments(pageNumber, session.accessToken);
        setTotalPages(Math.ceil(commentList.total / COMMENTS_PER_PAGE));
        setComments(commentList.data);
        // A comment only holds the number of its post, so we load the titles separately.
        // The Set removes repeated numbers.
        const postIds = [...new Set(commentList.data.map((comment) => comment.post_id))];
        setBlogPosts(
          await Promise.all(postIds.map((postId) => fetchBlogPostById(String(postId), session))),
        );
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      }
    }

    void loadComments(adminSession);
  }, [adminSession, pageNumber]);

  async function handleDecision(commentId: number, isApproved: boolean) {
    if (!adminSession) {
      return;
    }
    setIsSaving(true);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      if (isApproved) {
        await approveComment(commentId, adminSession.accessToken);
      } else {
        await deleteComment(commentId, adminSession);
      }
      setComments((current) => current?.filter((comment) => comment.id !== commentId) ?? null);
      setSuccessMessage(isApproved ? 'The comment is published.' : 'The comment was deleted.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
      setCommentIdToDelete(null);
    }
  }

  if (!adminSession) {
    return (
      <div className={styles.page}>
        <title>Comments to approve | GEN AI Blog</title>
        <h1>Comments to approve</h1>
        <StatusMessage type="empty">Only post moderators can approve comments.</StatusMessage>
        <button type="button" className={styles.mainButton} onClick={() => startSignIn('admin')}>
          Post Moderator Login
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <title>Comments to approve | GEN AI Blog</title>
      <h1>Comments to approve</h1>

      {successMessage && <StatusMessage type="success">{successMessage}</StatusMessage>}
      {errorMessage && <StatusMessage type="error">{errorMessage}</StatusMessage>}
      {!comments && !errorMessage && (
        <StatusMessage type="loading">Loading comments…</StatusMessage>
      )}
      {comments?.length === 0 && (
        <StatusMessage type="empty">No comments wait for approval.</StatusMessage>
      )}

      {comments?.map((comment) => {
        const blogPost = blogPosts.find((post) => post.id === comment.post_id);
        return (
          <CommentCard key={comment.id} comment={comment}>
            {commentIdToDelete === comment.id ? (
              // Deleting can't be undone, so we ask once more.
              <>
                <span>Delete this comment for good?</span>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleDecision(comment.id, false)}
                >
                  Yes, delete it
                </button>
                <button type="button" onClick={() => setCommentIdToDelete(null)}>
                  Keep it
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleDecision(comment.id, true)}
                >
                  Approve
                </button>
                <button type="button" onClick={() => setCommentIdToDelete(comment.id)}>
                  Delete
                </button>
              </>
            )}
            {/* Readers can't open a draft, so only published posts get a link. */}
            {blogPost?.status === 'published' && (
              <Link to={`/posts/${blogPost.slug}`}>{blogPost.title}</Link>
            )}
          </CommentCard>
        );
      })}

      {totalPages > 1 && (
        <nav className={styles.pagination} aria-label="Pages">
          {pageNumber > 1 && <Link to={`/comments?page=${pageNumber - 1}`}>Newer comments</Link>}
          <span>
            Page {pageNumber} of {totalPages}
          </span>
          {pageNumber < totalPages && (
            <Link to={`/comments?page=${pageNumber + 1}`}>Older comments</Link>
          )}
        </nav>
      )}
    </div>
  );
}
