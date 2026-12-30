// These interfaces match the JSON of the FastAPI backend.

import type { LoginRoleType } from './auth.types';

export interface CommentAuthorInterface {
  id: number;
  display_name: string;
  role: LoginRoleType;
}

/** A comment as readers and its writer see it. */
export interface CommentInterface {
  id: number;
  body: string;
  created_at: string;
  account: CommentAuthorInterface;
  /** True while the comment waits for approval. */
  is_hidden: boolean;
}

/** A comment as post moderators see it. */
export interface ReviewCommentInterface extends CommentInterface {
  post_id: number;
}

/** One page of the comments to review. */
export interface ReviewCommentListInterface {
  data: ReviewCommentInterface[];
  total: number;
  page: number;
  page_size: number;
}
