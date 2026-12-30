import { useState, type FormEvent } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { BlogPostCard } from '../../components/BlogPostCard/BlogPostCard';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { useBlogPosts } from '../../hooks/useBlogPosts';
import styles from './HomePage.module.scss';

export function HomePage() {
  // The search and page number live in the address (/?search=react&page=2). That way
  // the browser's back button works, and a search can be bookmarked.
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSearch = searchParams.get('search') ?? '';
  const pageNumber = Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1);

  const [searchText, setSearchText] = useState(activeSearch);
  const { blogPosts, totalPages, isLoading, errorMessage } = useBlogPosts(activeSearch, pageNumber);

  // Another page can send a message along, for example after deleting a post.
  const successMessage: string | undefined = useLocation().state?.successMessage;

  function handleSearch(event: FormEvent) {
    // Without this, the browser would reload the whole page.
    event.preventDefault();
    const trimmedText = searchText.trim();
    setSearchParams(trimmedText ? { search: trimmedText } : {});
  }

  function buildPageLink(newPageNumber: number): string {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', String(newPageNumber));
    return `/?${newParams}`;
  }

  return (
    <div className={styles.page}>
      <title>GEN AI Blog</title>
      {successMessage && <StatusMessage type="success">{successMessage}</StatusMessage>}

      <div className={styles.heading}>
        <h1>{activeSearch ? `Results for “${activeSearch}”` : 'Latest posts'}</h1>
        <form className={styles.search} onSubmit={handleSearch}>
          <input
            type="search"
            aria-label="Search posts"
            placeholder="Search posts"
            maxLength={100}
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </div>

      {activeSearch && (
        <Link to="/" className={styles.clearSearch}>
          Show all posts
        </Link>
      )}

      {isLoading && <StatusMessage type="loading">Loading posts…</StatusMessage>}
      {errorMessage && <StatusMessage type="error">{errorMessage}</StatusMessage>}
      {!isLoading && !errorMessage && blogPosts.length === 0 && (
        <StatusMessage type="empty">
          {activeSearch ? 'No posts match. Try a shorter word.' : 'There are no posts here yet.'}
        </StatusMessage>
      )}

      {!isLoading &&
        !errorMessage &&
        blogPosts.map((blogPost, index) => (
          <BlogPostCard
            key={blogPost.id}
            blogPost={blogPost}
            isFeatured={index === 0 && pageNumber === 1 && !activeSearch}
          />
        ))}

      {!isLoading && !errorMessage && totalPages > 1 && (
        <nav className={styles.pagination} aria-label="Pages">
          {pageNumber > 1 && <Link to={buildPageLink(pageNumber - 1)}>Newer posts</Link>}
          <span>
            Page {pageNumber} of {totalPages}
          </span>
          {pageNumber < totalPages && <Link to={buildPageLink(pageNumber + 1)}>Older posts</Link>}
        </nav>
      )}
    </div>
  );
}
