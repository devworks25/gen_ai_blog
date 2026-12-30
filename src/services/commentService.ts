// All requests about comments. Signed-in people write them, post moderators approve or
// delete them, and everyone reads them.

import type { SessionInterface } from '../types/auth.types';
import type {
  CommentInterface,
  ReviewCommentInterface,
  ReviewCommentListInterface,
} from '../types/comment.types';
import { sendApiRequest } from './apiClient';

export const COMMENTS_PER_PAGE = 20;

export function fetchCommentsOfPost(postSlug: string): Promise<CommentInterface[]> {
  return sendApiRequest(`/posts/${encodeURIComponent(postSlug)}/comments`);
}

export function createComment(
  postSlug: string,
  commentText: string,
  accessToken: string,
): Promise<CommentInterface> {
  return sendApiRequest(`/posts/${encodeURIComponent(postSlug)}/comments`, {
    method: 'POST',
    body: { body: commentText },
    accessToken,
  });
}

/** Users can delete their own comments, post moderators every comment. */
export function deleteComment(
  commentId: number,
  { role, accessToken }: SessionInterface,
): Promise<void> {
  const path = role === 'admin' ? '/admin/comments' : '/comments';
  return sendApiRequest(`${path}/${commentId}`, { method: 'DELETE', accessToken });
}

/** The signed-in user's account number, which tells us which comments are their own. */
export async function fetchOwnAccountId(accessToken: string): Promise<number> {
  const account = await sendApiRequest<{ id: number }>('/me', { accessToken });
  return account.id;
}

/** The comments on all posts that wait for approval, newest first. */
export function fetchWaitingComments(
  pageNumber: number,
  accessToken: string,
): Promise<ReviewCommentListInterface> {
  const query = new URLSearchParams({
    is_hidden: 'true',
    page: String(pageNumber),
    page_size: String(COMMENTS_PER_PAGE),
  });
  return sendApiRequest(`/admin/comments?${query}`, { accessToken });
}

export function approveComment(
  commentId: number,
  accessToken: string,
): Promise<ReviewCommentInterface> {
  return sendApiRequest(`/admin/comments/${commentId}/show`, { method: 'POST', accessToken });
}
