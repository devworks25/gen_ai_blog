import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { useAuth } from '../../hooks/useAuth';
import { buildImageUrl, getErrorMessage } from '../../services/apiClient';
import { startSignIn } from '../../services/authService';
import {
  createBlogPost,
  fetchBlogPostById,
  updateBlogPost,
  uploadCoverImage,
} from '../../services/blogPostService';
import type { BlogPostInputInterface } from '../../types/blogPost.types';
import { validateBlogPost, type BlogPostErrorsType } from '../../utils/validateBlogPost';
import styles from './BlogPostFormPage.module.scss';

// Text fields always hold text. handleSubmit turns it into what the backend expects.
const EMPTY_FORM = { title: '', summary: '', content: '', cover_image: '', tags: '' };

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** Users create a post at /posts/new and change their own at /posts/:postId/edit. */
export function BlogPostFormPage() {
  const { postId } = useParams();
  const { userSession, adminSession } = useAuth();
  const navigate = useNavigate();

  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<BlogPostErrorsType>({});
  const [errorMessage, setErrorMessage] = useState('');
  // A new post has nothing to load, so its form is ready immediately.
  const [isFormReady, setIsFormReady] = useState(postId === undefined);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const pageTitle = postId ? 'Edit post' : 'Write a post';

  // When editing, fill the form with the current post.
  useEffect(() => {
    if (!postId || !userSession) {
      return;
    }
    fetchBlogPostById(postId, userSession)
      .then((blogPost) => {
        setFormValues({
          title: blogPost.title,
          summary: blogPost.summary,
          content: blogPost.content,
          cover_image: blogPost.cover_image ?? '',
          tags: blogPost.tags.map((tag) => tag.name).join(', '),
        });
        setIsFormReady(true);
      })
      .catch((error: unknown) => setErrorMessage(getErrorMessage(error)));
  }, [postId, userSession]);

  // One function for all fields: the name of the field decides which value changes.
  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({ ...currentValues, [name]: value }));
  }

  // The image is uploaded as soon as it is chosen. The post then only stores its path.
  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const imageFile = event.target.files?.[0];
    // Empty the field, so that the same file can be chosen again after "Remove image".
    event.target.value = '';
    if (!imageFile || !userSession) {
      return;
    }
    if (imageFile.size > MAX_IMAGE_BYTES) {
      setFieldErrors((current) => ({ ...current, cover_image: 'Choose an image of up to 8 MB.' }));
      return;
    }
    setIsUploading(true);
    setFieldErrors((current) => ({ ...current, cover_image: undefined }));
    try {
      const imagePath = await uploadCoverImage(imageFile, userSession.accessToken);
      setFormValues((current) => ({ ...current, cover_image: imagePath }));
    } catch (error) {
      setFieldErrors((current) => ({ ...current, cover_image: getErrorMessage(error) }));
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!userSession) {
      return;
    }

    const blogPostInput: BlogPostInputInterface = {
      title: formValues.title.trim(),
      summary: formValues.summary.trim(),
      content: formValues.content.trim(),
      cover_image: formValues.cover_image || null,
      // "React, , CSS" becomes ["React", "CSS"].
      tags: formValues.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag !== ''),
    };

    const newFieldErrors = validateBlogPost(blogPostInput);
    setFieldErrors(newFieldErrors);
    if (Object.keys(newFieldErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    try {
      const savedPost = postId
        ? await updateBlogPost(postId, blogPostInput, userSession)
        : await createBlogPost(blogPostInput, userSession);
      if (savedPost.status === 'published') {
        await navigate(`/posts/${savedPost.slug}`, {
          state: { successMessage: postId ? 'Your changes are saved.' : 'Your post is published.' },
        });
      } else {
        // Readers can't open this post yet, so we show the preview instead.
        await navigate(`/posts/${savedPost.id}/preview`, {
          state: { successMessage: 'Your post is saved.' },
        });
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setIsSaving(false);
    }
  }

  if (!userSession) {
    return (
      <div className={styles.page}>
        <title>{`${pageTitle} | GEN AI Blog`}</title>
        <h1>{pageTitle}</h1>
        <StatusMessage type="empty">
          {adminSession
            ? 'Post moderators approve posts. To write one, sign out and use User Login.'
            : 'Sign in to write a post.'}
        </StatusMessage>
        {!adminSession && (
          <button type="button" className={styles.mainButton} onClick={() => startSignIn('user')}>
            User Login
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <title>{`${pageTitle} | GEN AI Blog`}</title>
      <h1>{pageTitle}</h1>
      <p className={styles.hint}>
        A post moderator checks each post before readers see it. If you change a published post, it
        is hidden until it is approved again.
      </p>
      {!isFormReady && !errorMessage && <StatusMessage type="loading">Loading post…</StatusMessage>}

      {isFormReady && (
        // noValidate turns off the browser's own messages, because we show ours.
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              value={formValues.title}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby="title-error"
            />
            <p id="title-error" className={styles.fieldError}>
              {fieldErrors.title}
            </p>
          </div>

          <div>
            <label htmlFor="summary">Summary (optional)</label>
            <textarea
              id="summary"
              name="summary"
              rows={2}
              value={formValues.summary}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.summary)}
              aria-describedby="summary-error"
            />
            <p id="summary-error" className={styles.fieldError}>
              {fieldErrors.summary}
            </p>
          </div>

          <div>
            <label htmlFor="content">Content, in Markdown</label>
            <textarea
              id="content"
              name="content"
              rows={16}
              value={formValues.content}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.content)}
              aria-describedby="content-error"
            />
            <p id="content-error" className={styles.fieldError}>
              {fieldErrors.content}
            </p>
          </div>

          <div>
            <label htmlFor="tags">Tags, separated by commas (optional)</label>
            <input
              id="tags"
              name="tags"
              value={formValues.tags}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.tags)}
              aria-describedby="tags-error"
            />
            <p id="tags-error" className={styles.fieldError}>
              {fieldErrors.tags}
            </p>
          </div>

          <div>
            <label htmlFor="cover_image">Cover image (optional)</label>
            {formValues.cover_image && (
              <div className={styles.coverPreview}>
                <img src={buildImageUrl(formValues.cover_image)} alt="Your cover" />
                <button
                  type="button"
                  onClick={() => setFormValues((current) => ({ ...current, cover_image: '' }))}
                >
                  Remove image
                </button>
              </div>
            )}
            <input
              id="cover_image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={isUploading}
              onChange={handleImageChange}
              aria-invalid={Boolean(fieldErrors.cover_image)}
              aria-describedby="cover_image-hint cover_image-error"
            />
            <p id="cover_image-hint" className={styles.fieldHint}>
              {isUploading ? 'Uploading…' : 'JPEG, PNG, WebP or AVIF, up to 8 MB.'}
            </p>
            <p id="cover_image-error" className={styles.fieldError}>
              {fieldErrors.cover_image}
            </p>
          </div>

          <button type="submit" className={styles.mainButton} disabled={isSaving || isUploading}>
            {isSaving ? 'Saving…' : 'Send for approval'}
          </button>
        </form>
      )}

      {errorMessage && <StatusMessage type="error">{errorMessage}</StatusMessage>}
    </div>
  );
}
