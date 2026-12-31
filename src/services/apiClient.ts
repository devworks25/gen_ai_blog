// The one place that knows how to talk to the backend. The other services use it.

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/** The JSON format of every error the backend sends. */
interface ApiErrorBodyInterface {
  error?: {
    message: string;
    details?: { field: string; message: string }[] | null;
  };
}

interface ApiRequestOptionsInterface {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  accessToken?: string;
}

/** An error with a message that is safe to show, and the HTTP status (0 = no answer). */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function createApiError(response: Response): Promise<ApiError> {
  // A proxy or a crashed server may answer with something that isn't JSON.
  const errorBody: ApiErrorBodyInterface = await response.json().catch(() => ({}));
  const invalidFields = errorBody.error?.details?.map(
    // The backend names a field "body.title". People only need "title".
    (detail) => `${detail.field.replace('body.', '')}: ${detail.message}`,
  );
  const message =
    invalidFields?.join('. ') ||
    errorBody.error?.message ||
    'The server had a problem. Please try again.';
  return new ApiError(message, response.status);
}

/** Send a request to a full address and return the JSON answer. */
export async function sendRequest<ResponseBody>(
  url: string,
  requestOptions?: RequestInit,
): Promise<ResponseBody> {
  let response: Response;
  try {
    response = await fetch(url, requestOptions);
  } catch {
    // fetch only fails like this when there is no usable answer at all.
    throw new ApiError(
      "Can't reach the blog server. Check that FastAPI is running and allows this website.",
      0,
    );
  }

  if (!response.ok) {
    throw await createApiError(response);
  }
  // 204 means "done, nothing to return", for example after deleting a post.
  if (response.status === 204) {
    return undefined as ResponseBody;
  }
  return response.json();
}

/** Send JSON or a file to a full address, optionally as the signed-in person. */
export function sendJsonRequest<ResponseBody>(
  url: string,
  { method = 'GET', body, accessToken }: ApiRequestOptionsInterface = {},
): Promise<ResponseBody> {
  const headers = new Headers();
  // For a file (FormData), the browser sets the right Content-Type by itself.
  const isFile = body instanceof FormData;
  if (body !== undefined && !isFile) {
    headers.set('Content-Type', 'application/json');
  }
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return sendRequest<ResponseBody>(url, {
    method,
    headers,
    body: isFile || body === undefined ? body : JSON.stringify(body),
  });
}

/** Send a request to the blog API. The path starts after /api/v1. */
export function sendApiRequest<ResponseBody>(
  path: string,
  options?: ApiRequestOptionsInterface,
): Promise<ResponseBody> {
  return sendJsonRequest<ResponseBody>(`${API_BASE_URL}/api/v1${path}`, options);
}

/** Turn any caught error into text for the reader. */
export function getErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'Something went wrong. Please try again.';
  }
  // 401 means that the token isn't accepted, almost always because it is too old.
  if (error.status === 401) {
    return 'Your sign-in has expired. Copy any unsaved text, then sign out and sign in again.';
  }
  return error.message;
}

/** Uploaded images are stored on the backend, so their path needs its address in front. */
export function buildImageUrl(imagePath: string): string {
  return imagePath.startsWith('/') ? `${API_BASE_URL}${imagePath}` : imagePath;
}
