import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { BlogPostCard } from '../../components/BlogPostCard/BlogPostCard';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/apiClient';
import {
  fetchBlogPostsToManage,
  POSTS_PER_PAGE,
  publishBlogPost,
} from '../../services/blogPostService';
import type { BlogPostSummaryInterface } from '../../types/blogPost.types';
import styles from './ManagePostsPage.module.scss';

/** Users find all their own posts here. Post moderators find the posts that wait for them. */
export function ManagePostsPage() {
  const { session, adminSession } = useAuth();
  const [searchParams] = useSearchParams();
  const pageNumber = Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1);
  // Another page can send a message along, for example after deleting a post.
  const [successMessage, setSuccessMessage] = useState<string>(
    useLocation().state?.successMessage ?? '',
  );

  const [blogPosts, setBlogPosts] = useState<BlogPostSummaryInterface[] | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const pageTitle = adminSession ? 'Posts to approve' : 'My posts';

  useEffect(() => {
    if (!session) {
      return;
    }
    fetchBlogPostsToManage(pageNumber, session)
      .then((blogPostList) => {
        setBlogPosts(blogPostList.data);
        setTotalPages(Math.ceil(blogPostList.total / POSTS_PER_PAGE));
      })
      .catch((error: unknown) => setErrorMessage(getErrorMessage(error)));
  }, [session, pageNumber]);

  async function handleApprove(blogPost: BlogPostSummaryInterface) {
    if (!adminSession) {
      return;
    }
    setIsSaving(true);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      await publishBlogPost(blogPost.id, adminSession.accessToken);
      setBlogPosts((current) => current?.filter((post) => post.id !== blogPost.id) ?? null);
      setSuccessMessage(`“${blogPost.title}” is published.`);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  if (!session) {
    return (
      <div className={styles.page}>
        <title>{`${pageTitle} | GEN AI Blog`}</title>
        <h1>{pageTitle}</h1>
        <StatusMessage type="empty">Sign in at the top to see your posts.</StatusMessage>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <title>{`${pageTitle} | GEN AI Blog`}</title>
      <h1>{pageTitle}</h1>

      {successMessage && <StatusMessage type="success">{successMessage}</StatusMessage>}
      {errorMessage && <StatusMessage type="error">{errorMessage}</StatusMessage>}
      {!blogPosts && !errorMessage && <StatusMessage type="loading">Loading posts…</StatusMessage>}
      {blogPosts?.length === 0 && (
        <StatusMessage type="empty">
          {adminSession ? 'No posts wait for approval.' : 'You have no posts here yet.'}
        </StatusMessage>
      )}

      {blogPosts?.map((blogPost) => (
        <BlogPostCard key={blogPost.id} blogPost={blogPost} opensPreview>
          {adminSession && (
            <>
              <button type="button" disabled={isSaving} onClick={() => handleApprove(blogPost)}>
                Approve
              </button>
              <Link to={`/posts/${blogPost.id}/preview`}>Read post</Link>
            </>
          )}
        </BlogPostCard>
      ))}

      {totalPages > 1 && (
        <nav className={styles.pagination} aria-label="Pages">
          {pageNumber > 1 && <Link to={`/manage-posts?page=${pageNumber - 1}`}>Newer posts</Link>}
          <span>
            Page {pageNumber} of {totalPages}
          </span>
          {pageNumber < totalPages && (
            <Link to={`/manage-posts?page=${pageNumber + 1}`}>Older posts</Link>
          )}
        </nav>
      )}
    </div>
  );
}
