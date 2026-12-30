import { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { CommentSection } from '../../components/CommentSection/CommentSection';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { useAuth } from '../../hooks/useAuth';
import { buildImageUrl, getErrorMessage } from '../../services/apiClient';
import {
  deleteBlogPost,
  fetchBlogPostById,
  fetchBlogPostBySlug,
  publishBlogPost,
} from '../../services/blogPostService';
import type { BlogPostInterface } from '../../types/blogPost.types';
import { formatDate } from '../../utils/formatDate';
import styles from './BlogPostDetailPage.module.scss';

/**
 * One post. This page serves two addresses: /posts/:postSlug for readers, and
 * /posts/:postId/preview for its writer and post moderators, also before it is approved.
 */
export function BlogPostDetailPage() {
  const { postSlug = '', postId } = useParams();
  const { session, userSession, adminSession } = useAuth();
  const navigate = useNavigate();
  const successMessage: string | undefined = useLocation().state?.successMessage;

  const [blogPost, setBlogPost] = useState<BlogPostInterface | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const deleteDialog = useRef<HTMLDialogElement>(null);

  // Post moderators can delete every post. Users open the preview of their own posts for this.
  const canDelete = adminSession !== null || (postId !== undefined && userSession !== null);

  useEffect(() => {
    if (postId && !session) {
      return;
    }
    const request =
      postId && session ? fetchBlogPostById(postId, session) : fetchBlogPostBySlug(postSlug);
    request
      .then(setBlogPost)
      .catch((error: unknown) => setErrorMessage(getErrorMessage(error)));
  }, [postSlug, postId, session]);

  async function handleApprove() {
    if (!blogPost || !adminSession) {
      return;
    }
    setIsSaving(true);
    setErrorMessage('');
    try {
      const publishedPost = await publishBlogPost(blogPost.id, adminSession.accessToken);
      await navigate(`/posts/${publishedPost.slug}`, {
        replace: true,
        state: { successMessage: 'The post is published.' },
      });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!blogPost || !session) {
      return;
    }
    setIsSaving(true);
    setErrorMessage('');
    try {
      await deleteBlogPost(blogPost.id, session);
      // "replace" keeps the back button from returning to a post that is gone.
      await navigate(postId ? '/manage-posts' : '/', {
        replace: true,
        state: { successMessage: `“${blogPost.title}” was deleted.` },
      });
    } catch (error) {
      deleteDialog.current?.close();
      setErrorMessage(getErrorMessage(error));
      setIsSaving(false);
    }
  }

  if (postId && !session) {
    return (
      <div className={styles.page}>
        <title>Preview | GEN AI Blog</title>
        <StatusMessage type="empty">Sign in at the top to see this preview.</StatusMessage>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {successMessage && <StatusMessage type="success">{successMessage}</StatusMessage>}
      {errorMessage && <StatusMessage type="error">{errorMessage}</StatusMessage>}
      {!blogPost && !errorMessage && <StatusMessage type="loading">Loading post…</StatusMessage>}

      {blogPost && (
        <article>
          <title>{`${blogPost.title} | GEN AI Blog`}</title>
          <h1 className={styles.title}>{blogPost.title}</h1>
          {blogPost.summary && <p className={styles.summary}>{blogPost.summary}</p>}
          <p className={styles.details}>
            <span>{blogPost.author_name}</span>
            {blogPost.published_at && (
              <time dateTime={blogPost.published_at}>{formatDate(blogPost.published_at)}</time>
            )}
            <span>{blogPost.tags.map((tag) => tag.name).join(', ')}</span>
          </p>

          {postId && (
            <StatusMessage type="empty">
              {blogPost.status === 'draft'
                ? 'This post waits for approval. Readers see it after someone approves it with Post Moderator Login.'
                : 'Readers can see this post.'}
            </StatusMessage>
          )}
          {canDelete && (
            <div className={styles.actions}>
              {postId && userSession && <Link to={`/posts/${blogPost.id}/edit`}>Edit post</Link>}
              {adminSession && blogPost.status === 'draft' && (
                <button
                  type="button"
                  className={styles.approve}
                  disabled={isSaving}
                  onClick={handleApprove}
                >
                  Approve
                </button>
              )}
              <button type="button" onClick={() => deleteDialog.current?.showModal()}>
                Delete post
              </button>
            </div>
          )}

          {blogPost.cover_image && (
            <img className={styles.cover} src={buildImageUrl(blogPost.cover_image)} alt="" />
          )}

          {/* react-markdown never runs HTML or scripts that are written inside a post. */}
          <div className={styles.content}>
            <Markdown>{blogPost.content}</Markdown>
          </div>

          {/* The preview is only for checking the post. Its comments are on the public page. */}
          {!postId && <CommentSection postSlug={blogPost.slug} />}

          {/* The browser's own dialog handles focus and the Escape key for us. */}
          <dialog ref={deleteDialog} className={styles.dialog} aria-labelledby="delete-question">
            <h2 id="delete-question">Delete this post?</h2>
            <p>“{blogPost.title}” and its comments will be gone for good.</p>
            <div className={styles.dialogButtons}>
              <button type="button" onClick={() => deleteDialog.current?.close()}>
                Keep it
              </button>
              <button
                type="button"
                className={styles.confirmDelete}
                disabled={isSaving}
                onClick={handleDelete}
              >
                {isSaving ? 'Deleting…' : 'Delete post'}
              </button>
            </div>
          </dialog>
        </article>
      )}
    </div>
  );
}
