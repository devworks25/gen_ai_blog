import type { BlogPostInputInterface } from '../types/blogPost.types';

/** One optional message per form field. An empty object means that everything is fine. */
export type BlogPostErrorsType = Partial<Record<keyof BlogPostInputInterface, string>>;

/** Check a post before sending it. The limits are the same as in the backend. */
export function validateBlogPost(blogPostInput: BlogPostInputInterface): BlogPostErrorsType {
  const errors: BlogPostErrorsType = {};

  if (blogPostInput.title === '') {
    errors.title = 'Enter a title.';
  } else if (blogPostInput.title.length > 300) {
    errors.title = 'Use at most 300 characters.';
  }

  if (blogPostInput.summary.length > 400) {
    errors.summary = 'Use at most 400 characters.';
  }

  if (blogPostInput.content === '') {
    errors.content = 'Write some content.';
  } else if (blogPostInput.content.length > 200_000) {
    errors.content = 'Use at most 200,000 characters.';
  }

  if (blogPostInput.tags.length > 10) {
    errors.tags = 'Use at most 10 tags.';
  } else if (blogPostInput.tags.some((tag) => tag.length > 60)) {
    errors.tags = 'Use at most 60 characters for each tag.';
  }

  return errors;
}
