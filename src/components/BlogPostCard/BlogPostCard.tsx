import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { buildImageUrl } from '../../services/apiClient';
import type { BlogPostSummaryInterface } from '../../types/blogPost.types';
import { formatDate } from '../../utils/formatDate';
import styles from './BlogPostCard.module.scss';

interface BlogPostCardProps {
  blogPost: BlogPostSummaryInterface;
  /** Shows the post larger, for the newest post on the home page. */
  isFeatured?: boolean;
  /** Opens the preview, which also works for posts that readers can't see yet. */
  opensPreview?: boolean;
  /** Buttons below the text. */
  children?: ReactNode;
}

export function BlogPostCard({
  blogPost,
  isFeatured = false,
  opensPreview = false,
  children,
}: BlogPostCardProps) {
  const postPath = opensPreview ? `/posts/${blogPost.id}/preview` : `/posts/${blogPost.slug}`;

  return (
    <article className={isFeatured ? `${styles.card} ${styles.featured}` : styles.card}>
      <div className={styles.text}>
        <h2 className={styles.title}>
          <Link to={postPath}>{blogPost.title}</Link>
        </h2>
        {blogPost.summary && <p className={styles.summary}>{blogPost.summary}</p>}
        <p className={styles.details}>
          {blogPost.status === 'draft' && <strong>Waiting for approval</strong>}
          <span>{blogPost.author_name}</span>
          {blogPost.published_at && (
            <time dateTime={blogPost.published_at}>{formatDate(blogPost.published_at)}</time>
          )}
          <span>{blogPost.tags.map((tag) => tag.name).join(', ')}</span>
        </p>
        {children && <div className={styles.actions}>{children}</div>}
      </div>
      {blogPost.cover_image && (
        // The title already describes the post, so screen readers can skip the picture.
        <img className={styles.cover} src={buildImageUrl(blogPost.cover_image)} alt="" />
      )}
    </article>
  );
}
