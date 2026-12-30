import { useEffect, useState } from 'react';
import { getErrorMessage } from '../services/apiClient';
import { fetchAllBlogPosts, POSTS_PER_PAGE } from '../services/blogPostService';
import type { BlogPostSummaryInterface } from '../types/blogPost.types';

/** Load one page of blog posts, again whenever the search text or page changes. */
export function useBlogPosts(searchText: string, pageNumber: number) {
  const [blogPosts, setBlogPosts] = useState<BlogPostSummaryInterface[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    // Set to true when a newer request replaces this one, so that a slow, old answer
    // can't overwrite the newer result.
    let isOutdated = false;

    async function loadBlogPosts() {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const blogPostList = await fetchAllBlogPosts(searchText, pageNumber);
        if (!isOutdated) {
          setBlogPosts(blogPostList.data);
          setTotalPages(Math.ceil(blogPostList.total / POSTS_PER_PAGE));
        }
      } catch (error) {
        if (!isOutdated) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (!isOutdated) {
          setIsLoading(false);
        }
      }
    }

    void loadBlogPosts();
    return () => {
      isOutdated = true;
    };
  }, [searchText, pageNumber]);

  return { blogPosts, totalPages, isLoading, errorMessage };
}
