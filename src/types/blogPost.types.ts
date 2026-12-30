// These interfaces match the JSON of the FastAPI backend, which is why the
// property names use underscores.

export interface BlogPostTagInterface {
  name: string;
  slug: string;
}

/** A post as it appears in the list. The list doesn't include the full content. */
export interface BlogPostSummaryInterface {
  id: number;
  /** The readable, unique part of the post's address, such as "my-first-post". */
  slug: string;
  title: string;
  summary: string;
  cover_image: string | null;
  author_name: string | null;
  status: 'draft' | 'published';
  tags: BlogPostTagInterface[];
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

/** A complete post. */
export interface BlogPostInterface extends BlogPostSummaryInterface {
  content: string;
}

/** One page of the post list. */
export interface BlogPostListInterface {
  data: BlogPostSummaryInterface[];
  total: number;
  page: number;
  page_size: number;
}

/** What we send to create or change a post. */
export interface BlogPostInputInterface {
  title: string;
  summary: string;
  content: string;
  cover_image: string | null;
  tags: string[];
}
