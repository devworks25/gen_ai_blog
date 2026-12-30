// All requests about blog posts. Reading is public, writing needs a session.

import type { SessionInterface } from '../types/auth.types';
import type {
  BlogPostInputInterface,
  BlogPostInterface,
  BlogPostListInterface,
} from '../types/blogPost.types';
import { sendApiRequest } from './apiClient';

export const POSTS_PER_PAGE = 10;

export function fetchAllBlogPosts(
  searchText: string,
  pageNumber: number,
): Promise<BlogPostListInterface> {
  // URLSearchParams escapes special characters such as & and spaces.
  const query = new URLSearchParams({
    search: searchText,
    page: String(pageNumber),
    page_size: String(POSTS_PER_PAGE),
  });
  return sendApiRequest(`/posts?${query}`);
}

export function fetchBlogPostBySlug(postSlug: string): Promise<BlogPostInterface> {
  return sendApiRequest(`/posts/${encodeURIComponent(postSlug)}`);
}

// Post moderators can open every post, users only their own. The backend checks this.
function getManagePath({ role }: SessionInterface): string {
  return role === 'admin' ? '/admin/posts' : '/me/posts';
}

/** One page of the user's own posts, or of the posts that wait for a post moderator. */
export function fetchBlogPostsToManage(
  pageNumber: number,
  session: SessionInterface,
): Promise<BlogPostListInterface> {
  const query = new URLSearchParams({
    page: String(pageNumber),
    page_size: String(POSTS_PER_PAGE),
  });
  if (session.role === 'admin') {
    // A post that waits for approval is stored as a draft.
    query.set('status', 'draft');
  }
  return sendApiRequest(`${getManagePath(session)}?${query}`, {
    accessToken: session.accessToken,
  });
}

export function fetchBlogPostById(
  postId: string,
  session: SessionInterface,
): Promise<BlogPostInterface> {
  return sendApiRequest(`${getManagePath(session)}/${encodeURIComponent(postId)}`, {
    accessToken: session.accessToken,
  });
}

export function createBlogPost(
  blogPostInput: BlogPostInputInterface,
  session: SessionInterface,
): Promise<BlogPostInterface> {
  return sendApiRequest(getManagePath(session), {
    method: 'POST',
    body: blogPostInput,
    accessToken: session.accessToken,
  });
}

export function updateBlogPost(
  postId: string,
  blogPostInput: BlogPostInputInterface,
  session: SessionInterface,
): Promise<BlogPostInterface> {
  return sendApiRequest(`${getManagePath(session)}/${encodeURIComponent(postId)}`, {
    method: 'PUT',
    body: blogPostInput,
    accessToken: session.accessToken,
  });
}

/** Users can delete their own posts, post moderators every post. */
export function deleteBlogPost(postId: number, session: SessionInterface): Promise<void> {
  return sendApiRequest(`${getManagePath(session)}/${postId}`, {
    method: 'DELETE',
    accessToken: session.accessToken,
  });
}

/** Approve a waiting post, so that everyone can read it. Only for post moderators. */
export function publishBlogPost(postId: number, accessToken: string): Promise<BlogPostInterface> {
  return sendApiRequest(`/admin/posts/${postId}/publish`, { method: 'POST', accessToken });
}

/** Store an image on the backend and return its path, for the cover_image of a post. */
export async function uploadCoverImage(imageFile: File, accessToken: string): Promise<string> {
  const formData = new FormData();
  formData.set('file', imageFile);
  const image = await sendApiRequest<{ path: string }>('/me/images', {
    method: 'POST',
    body: formData,
    accessToken,
  });
  return image.path;
}
